import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { reseedDb } from "./helpers.js";
import { app } from "../index.js";

beforeEach(() => {
  reseedDb();
});

const isJson = (res) =>
  /application\/json/.test(res.headers["content-type"] ?? "");

describe("GET /albumes", () => {
  it("200 y un arreglo que contiene un slug sembrado", async () => {
    const res = await request(app).get("/albumes");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toContain("thriller");
  });
});

describe("GET /album/:slug", () => {
  it("slug existente -> 200 y el objeto del album", async () => {
    const res = await request(app).get("/album/thriller");
    expect(res.status).toBe(200);
    expect(isJson(res)).toBe(true);
    expect(res.body).toMatchObject({ slug: "thriller", titulo: "Thriller" });
  });

  it("slug inexistente -> 404 en JSON", async () => {
    const res = await request(app).get("/album/no-existe-tal-album");
    expect(res.status).toBe(404);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });
});

describe("GET /search/:text", () => {
  it("texto < 3 caracteres -> 400 en JSON", async () => {
    const res = await request(app).get("/search/ab");
    expect(res.status).toBe(400);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });
});

describe("POST /albumes", () => {
  const albumValido = {
    titulo: "Test Album Nuevo",
    artista: "Artista Test",
    genero: "Jazz",
    anio: 2021,
    sello: "Sello Test",
    pistas: 8,
  };

  it("cuerpo valido -> 201, cabecera Location y objeto creado", async () => {
    const res = await request(app).post("/albumes").send(albumValido);
    expect(res.status).toBe(201);
    expect(res.headers["location"]).toBe("/album/test-album-nuevo");
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("slug", "test-album-nuevo");
  });

  it("cuerpo invalido -> 400 en JSON", async () => {
    const res = await request(app)
      .post("/albumes")
      .send({ artista: "Falta titulo" });
    expect(res.status).toBe(400);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });

  it("slug duplicado -> 409 en JSON", async () => {
    const res = await request(app)
      .post("/albumes")
      .send({ ...albumValido, titulo: "Thriller" });
    expect(res.status).toBe(409);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });
});

describe("PUT /album/:slug", () => {
  it("existente y valido -> 200 y objeto actualizado", async () => {
    const res = await request(app)
      .put("/album/thriller")
      .send({ sello: "Sello Actualizado" });
    expect(res.status).toBe(200);
    expect(isJson(res)).toBe(true);
    expect(res.body).toMatchObject({ slug: "thriller", sello: "Sello Actualizado" });
  });

  it("inexistente -> 404 en JSON", async () => {
    const res = await request(app)
      .put("/album/no-existe-tal-album")
      .send({ sello: "X" });
    expect(res.status).toBe(404);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });
});

describe("DELETE /album/:slug", () => {
  it("existente -> 204 sin cuerpo", async () => {
    const res = await request(app).delete("/album/thriller");
    expect(res.status).toBe(204);
    expect(res.text).toBe("");
  });

  it("inexistente -> 404 en JSON", async () => {
    const res = await request(app).delete("/album/no-existe-tal-album");
    expect(res.status).toBe(404);
    expect(isJson(res)).toBe(true);
    expect(res.body).toHaveProperty("error");
  });
});
