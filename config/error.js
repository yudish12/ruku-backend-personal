export const API_STATUS_CODES = {
    INTERNAL_SERVER_ERROR: 500,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    CREATED: 201,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    SUCCESS: 200,
    OK: 200,
}

export const API_GENERIC_MESSAGES = {
    INTERNAL_SERVER_ERROR: "Something went wrong",
    PERMISSION_DENIED: "You do not have permission to access this resource",
    UNAUTHENTICATED: "Seems like you are not logged in, please login to continue",
    NOT_FOUND: "The resource you are looking for does not exist",
    VALIDATION_ERROR: "Validation failed",
}
