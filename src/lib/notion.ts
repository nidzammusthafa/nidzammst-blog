import { NotionAPI } from "notion-client";
import { ExtendedRecordMap } from "notion-types";

const notion = new NotionAPI();

/**
 * Mengambil data halaman dari Notion berdasarkan ID halaman.
 * @param pageId ID dari halaman Notion.
 * @returns Promise yang resolve ke ExtendedRecordMap dari halaman.
 */
export const getNotionPage = async (
  pageId: string
): Promise<ExtendedRecordMap> => {
  try {
    const recordMap = await notion.getPage(pageId);
    return recordMap;
  } catch (error) {
    console.error(`Gagal mengambil halaman Notion dengan ID ${pageId}:`, error);
    throw new Error("Gagal mengambil halaman Notion.");
  }
};
