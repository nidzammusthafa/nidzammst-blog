import { getNotionPage } from "./notion";
import {
  Block,
  CollectionPropertySchemaMap,
  ExtendedRecordMap,
} from "notion-types";

interface Post {
  id: string;
  title: string;
  url: string;
  coverImage: string | null;
  date: string | null;
  description: string | null;
  tags: string[];
}

/**
 * Mengambil dan memproses semua postingan dari database Notion.
 * @param databaseId ID dari database Notion.
 * @returns Promise yang resolve ke array objek Post.
 */
export const getAllPosts = async (databaseId: string): Promise<Post[]> => {
  const recordMap: ExtendedRecordMap = await getNotionPage(databaseId);
  const collectionId = Object.keys(recordMap.collection)[0];
  const collection = recordMap.collection[collectionId];
  const collectionQuery = recordMap.collection_query[collectionId];
  const schema = collection.value.schema;

  if (!collectionQuery) {
    return [];
  }

  let allBlockIds: string[] = [];

  // Iterate through all values in the collectionQuery object to find all blockIds
  for (const key in collectionQuery) {
    if (Object.prototype.hasOwnProperty.call(collectionQuery, key)) {
      const queryResult = collectionQuery[key];
      if (queryResult.blockIds && Array.isArray(queryResult.blockIds)) {
        allBlockIds = allBlockIds.concat(queryResult.blockIds);
      }
    }
  }

  // Use a Set to remove duplicate block IDs
  const uniqueBlockIds = [...new Set(allBlockIds)];

  const posts: Post[] = [];

  for (const blockId of uniqueBlockIds) {
    const block = recordMap.block[blockId];
    if (block?.value?.type === "page") {
      const page = block.value;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const properties: { [key: string]: any } = page.properties ?? {};

      const getPropertyValue = (propName: string) => {
        const propId =
          properties &&
          Object.keys(schema).find((key) => schema[key].name === propName);
        if (!propId || !properties[propId]) return null;
        // notion-types stores values in a specific format, we need to extract them
        const value = properties[propId][0][0];
        return value;
      };

      const title = getPropertyValue("title");
      const date = getPropertyValue("date");
      const description = getPropertyValue("description");
      const tags = getPropertyValue("tags");

      const formattedTags = tags ? tags.split(",") : [];

      posts.push({
        id: blockId,
        title: title || "Untitled",
        url: `/blogs/${blockId.replace(/-/g, "")}`,
        coverImage: null, // Placeholder for now, you need to implement this
        date: date || "No Date",
        description: description || "No Description",
        tags: formattedTags,
      });
    }
  }

  return posts;
};
