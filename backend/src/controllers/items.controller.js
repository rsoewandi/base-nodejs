import * as ItemModel from "../models/item.model.js";

// Log full error server-side, return a generic message to the client so we
// don't leak DB / stack details.
function fail(res, err, status = 500, publicMsg = "Internal server error") {
  console.error(err);
  res.status(status).json({ error: publicMsg });
}

export const getAll = async (_req, res) => {
  try {
    const items = await ItemModel.getAll();
    res.json(items);
  } catch (err) {
    fail(res, err);
  }
};

export const getOne = async (req, res) => {
  try {
    const item = await ItemModel.getById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  } catch (err) {
    fail(res, err);
  }
};

export const create = async (req, res) => {
  try {
    const item = await ItemModel.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    fail(res, err, 400, "Bad request");
  }
};

export const update = async (req, res) => {
  try {
    const item = await ItemModel.update(req.params.id, req.body);
    res.json(item);
  } catch (err) {
    fail(res, err, 400, "Bad request");
  }
};

export const remove = async (req, res) => {
  try {
    await ItemModel.remove(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    fail(res, err, 400, "Bad request");
  }
};
