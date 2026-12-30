// Shared by all models: adds createdAt/updatedAt and cleans the JSON we send.
export const schemaOptions = {
  timestamps: true,
  toJSON: {
    transform(doc, json) {
      if (json._id) json.id = json._id.toString();
      delete json._id;
      delete json.__v;
      delete json.passwordHash; // a second safety net; see select: false in User.js
      return json;
    },
  },
};
