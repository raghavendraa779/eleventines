use chrono::{SecondsFormat, Utc};

use crate::error::{AppError, AppResult};

/// Monotonic timestamp pair generated for each appended domain event.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HlcStamp {
    pub hlc_timestamp: String,
    pub created_at: String,
}

/// Hybrid Logical Clock producing lexicographically sortable timestamps
/// (`<physical_ms_16>-<counter_6>-<device_id>`) for deterministic event ordering.
#[derive(Debug, Clone)]
pub struct HlcClock {
    physical_ms: u64,
    counter: u32,
    device_id: String,
}

impl HlcClock {
    /// Creates a new clock anchored to `device_id`, resuming from `latest_hlc` if present.
    pub fn from_latest(device_id: impl Into<String>, latest_hlc: Option<&str>) -> AppResult<Self> {
        let device_id = device_id.into();
        if device_id.trim().is_empty() {
            return Err(AppError::Clock("device_id cannot be empty".to_string()));
        }

        let (physical_ms, counter) = match latest_hlc {
            Some(raw) => parse_hlc_prefix(raw)?,
            None => (0, 0),
        };

        Ok(Self {
            physical_ms,
            counter,
            device_id,
        })
    }

    /// Returns the originating device identifier bound to this clock.
    pub fn device_id(&self) -> &str {
        &self.device_id
    }

    /// Advances the clock and emits a monotonic `HlcStamp`.
    pub fn tick(&mut self) -> AppResult<HlcStamp> {
        let now = Utc::now();
        let now_ms_raw = now.timestamp_millis();
        let now_ms = u64::try_from(now_ms_raw)
            .map_err(|_| AppError::Clock("system clock returned negative unix millis".to_string()))?;

        if now_ms > self.physical_ms {
            self.physical_ms = now_ms;
            self.counter = 0;
        } else {
            self.counter = self
                .counter
                .checked_add(1)
                .ok_or_else(|| AppError::Clock("HLC logical counter overflow".to_string()))?;
        }

        let hlc_timestamp = format!("{:016}-{:06}-{}", self.physical_ms, self.counter, self.device_id);
        let created_at = now.to_rfc3339_opts(SecondsFormat::Millis, true);

        Ok(HlcStamp {
            hlc_timestamp,
            created_at,
        })
    }
}

fn parse_hlc_prefix(raw: &str) -> AppResult<(u64, u32)> {
    let mut parts = raw.splitn(3, '-');
    let ms_part = parts
        .next()
        .ok_or_else(|| AppError::Clock(format!("malformed HLC timestamp: {raw}")))?;
    let counter_part = parts
        .next()
        .ok_or_else(|| AppError::Clock(format!("malformed HLC timestamp: {raw}")))?;

    let physical_ms = ms_part
        .parse::<u64>()
        .map_err(|_| AppError::Clock(format!("invalid HLC millis in: {raw}")))?;
    let counter = counter_part
        .parse::<u32>()
        .map_err(|_| AppError::Clock(format!("invalid HLC counter in: {raw}")))?;

    Ok((physical_ms, counter))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_strictly_monotonic_hlc_timestamps() {
        let mut clock = HlcClock::from_latest("dev-1", None).expect("init clock");
        let a = clock.tick().expect("tick 1");
        let b = clock.tick().expect("tick 2");
        let c = clock.tick().expect("tick 3");

        assert!(a.hlc_timestamp < b.hlc_timestamp);
        assert!(b.hlc_timestamp < c.hlc_timestamp);
        assert!(a.created_at.ends_with('Z'));
    }

    #[test]
    fn resumes_monotonically_from_future_latest_stamp() {
        let future = "9999999999999999-000004-dev-1";
        let mut clock = HlcClock::from_latest("dev-1", Some(future)).expect("resume clock");
        let next = clock.tick().expect("tick after future stamp");

        assert_eq!(next.hlc_timestamp, "9999999999999999-000005-dev-1");
        assert!(next.hlc_timestamp.as_str() > future);
    }
}
