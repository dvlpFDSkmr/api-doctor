//  small error class that carries a status code,

export class AppError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message); // runs error class constructor,
    // super called 1st as parent must build object first
    this.status = status;
    this.name = "AppError";
  }
}
