export interface UseCase<Input, Output> {
  run(data: Input): Output | Promise<Output>;
}
