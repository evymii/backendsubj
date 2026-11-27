// Алдааг статус код болон талбарын нэртэй хамт шидэх класс
export class HttpError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}
