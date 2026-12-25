// Runs when no route matches the address
export function notFound(req, res) {
  res.status(404).json({ message: "This address does not exist" });
}

// Runs when a route has an error. Express knows it by the four parameters.
export function errorHandler(error, req, res, next) {
  // The answer has already started, so Express must finish it
  if (res.headersSent) return next(error);

  // The visitor sent something wrong, for example broken JSON
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "The request is not correct" });
  }

  console.error(error); // we see the details in the terminal
  res.status(500).json({ message: "Something went wrong" }); // the visitor sees only this
}
