class ApiError extends Error {
    constructor(
        StatusCode,
        message = "error",
        errors = [],
        stack = "",
    ) {
        super(messege)
        this.StatusCode = StatusCode
        this.message = message
        this.errors = errors
        this.data = null

        if (stack) {
            this.stack = stack
        }
        else {
            Error.captureStackTrace(this, this.constructor)
        }
    }
}

export { ApiError }