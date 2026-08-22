const AsyncHandler = (RequestHandler) => {
    return (req, res, next) => {
        Promise
            .resolve(RequestHandler(req, res, next))
            .catch((error) => {
                console.log("Error message:", error.message);
                console.log("Error stack:", error.stack);

                next(error)
            })
    }
}

export { AsyncHandler }