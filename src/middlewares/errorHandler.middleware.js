import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || error.status || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  // Central error logging per specification
  if (error.stack) {
    console.error(error.stack);
  } else {
    console.error(`[Error] ${error.statusCode} - ${error.message}`);
  }

  const response = {
    statusCode: error.statusCode,
    message: error.message,
    success: false,
    errors: error.errors || []
  };

  return res.status(error.statusCode).json(response);
};

export { errorHandler };
