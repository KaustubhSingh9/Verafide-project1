const multer = require("multer");

function errorHandler(err, req, res, next) {
  console.error(err);

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({
          error: "UploadError",
          message:
            "One of your files is too large — please use images under 15MB.",
        });
    }
    return res.status(400).json({ error: "UploadError", message: err.message });
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({
        error: "DuplicateKey",
        message: "You've already reviewed this product.",
      });
  }

  res
    .status(500)
    .json({
      error: "ServerError",
      message: "Something went wrong on the server.",
    });
}

module.exports = errorHandler;
