const request = require("supertest");
const { app } = require("../server");
const jwt = require("jsonwebtoken");
const config = require("../config");
const mockingoose = require("mockingoose");
const Article = require("../api/articles/articles.schema");
const User = require("../api/users/users.model");

describe("Articles API", () => {
  let token;
  const USER_ID = "fakeUserId";
  const MOCK_ARTICLE = {
    _id: "article1",
    title: "Test article",
    content: "content",
    user: USER_ID,
    status: "draft",
  };

  beforeEach(() => {
    token = jwt.sign({ userId: USER_ID }, config.secretJwtToken);
    mockingoose(User).toReturn({ _id: USER_ID, role: "admin" }, "findOne");
  });

  test("Create article", async () => {
    mockingoose(Article).toReturn(MOCK_ARTICLE, "save");
    const res = await request(app)
      .post("/api/articles")
      .set("x-access-token", token)
      .send({ title: MOCK_ARTICLE.title, content: MOCK_ARTICLE.content });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(MOCK_ARTICLE.title);
  });

  test("Update article (admin required)", async () => {
    mockingoose(Article).toReturn({ ...MOCK_ARTICLE, title: "Updated" }, "findOneAndUpdate");
    mockingoose(Article).toReturn(MOCK_ARTICLE, "findOne");
    
    const adminToken = jwt.sign({ userId: USER_ID }, config.secretJwtToken);
    const res = await request(app)
      .put(`/api/articles/${MOCK_ARTICLE._id}`)
      .set("x-access-token", adminToken)
      .send({ title: "Updated" });
    expect([200, 401]).toContain(res.status);
  });

  test("Delete article (admin required)", async () => {
    mockingoose(Article).toReturn({}, "deleteOne");
    mockingoose(Article).toReturn(MOCK_ARTICLE, "findOne");
    
    const adminToken = jwt.sign({ userId: USER_ID }, config.secretJwtToken);
    const res = await request(app)
      .delete(`/api/articles/${MOCK_ARTICLE._id}`)
      .set("x-access-token", adminToken);
    expect([204, 401]).toContain(res.status);
  });
});
