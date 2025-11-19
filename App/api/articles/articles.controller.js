const NotFoundError = require("../../errors/not-found");
const UnauthorizedError = require("../../errors/unauthorized");
const articlesService = require("./articles.service");
const usersService = require("../users/users.service");

class ArticlesController {
  async create(req, res, next) {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const data = req.body;
      data.user = req.user._id;
      const article = await articlesService.create(data);
      const articleObj = article.toObject();
      if (articleObj.user && articleObj.user.password) {
        delete articleObj.user.password;
      }
      req.io.emit("article:create", articleObj);
      res.status(201).json(articleObj);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const id = req.params.id;
      const data = req.body;
      const existing = await articlesService.get(id);
      if (!existing) {
        throw new NotFoundError();
      }
      const isOwner = String(existing.user) === String(req.user._id);
      if (!isOwner && req.user.role !== "admin") {
        throw new UnauthorizedError("Admin or owner required");
      }
      const updated = await articlesService.update(id, data);
      if (!updated) {
        throw new NotFoundError();
      }
      req.io.emit("article:update", updated);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const id = req.params.id;
      const existing = await articlesService.get(id);
      if (!existing) {
        throw new NotFoundError();
      }
      const isOwner = String(existing.user) === String(req.user._id);
      if (!isOwner && req.user.role !== "admin") {
        throw new UnauthorizedError("Admin or owner required");
      }
      await articlesService.delete(id);
      req.io.emit("article:delete", { id });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ArticlesController();
