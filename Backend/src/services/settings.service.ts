import { Setting, type ISetting } from '../models';

export async function getOrCreateWebsiteSettings(): Promise<ISetting> {
  let doc = await Setting.findOne();
  if (!doc) {
    doc = await Setting.create({});
  }
  return doc;
}
