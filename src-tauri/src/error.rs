use thiserror::Error;

/// Structured error type for the Eleventines Rust core and storage layer.
#[derive(Debug, Error)]
pub enum AppError {
    #[error("database error: {0}")]
    Database(#[from] rusqlite::Error),

    #[error("serialization error: {0}")]
    Serialization(#[from] serde_json::Error),

    #[error("filesystem error: {0}")]
    Io(#[from] std::io::Error),

    #[error("clock error: {0}")]
    Clock(String),

    #[error("invalid state: {0}")]
    InvalidState(String),

    #[error("lock poisoned: {0}")]
    LockPoisoned(String),
}

/// Convenience result alias used across the Rust core.
pub type AppResult<T> = Result<T, AppError>;

impl From<AppError> for String {
    fn from(err: AppError) -> Self {
        err.to_string()
    }
}
