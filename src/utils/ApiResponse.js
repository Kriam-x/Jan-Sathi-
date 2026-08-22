class APIresponse {
    constructor(StatusCode, Data, Message = "sucess") {
        this.StatusCode = StatusCode
        this.Data = Data
        this.message = Message
        this.sucess = StatusCode < 400
    }
}

export { APIresponse }