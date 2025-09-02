import "react-notion-x/src/styles.css";
import "prismjs/themes/prism-coy.css";
import { NotionPage } from "@/components/pages/NotionPage";
import { getNotionPage } from "@/lib/notion";

const fetchNotionPage = async () => {
  const NOTION_PAGE_ID = process.env.NOTION_PAGE_ID;

  if (!NOTION_PAGE_ID) {
    console.error("NOTION_PAGE_ID tidak ditemukan.");
    return null;
  }

  try {
    const recordMap = await getNotionPage(NOTION_PAGE_ID);
    return recordMap;
  } catch (error) {
    console.error("Gagal memuat data halaman Notion:", error);
    return null;
  }
};

export default async function BlogsPage() {
  const recordMap = await fetchNotionPage();

  if (!recordMap) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>
          Halaman tidak dapat dimuat. Silakan periksa konfigurasi Notion Anda.
        </p>
      </div>
    );
  }

  return (
    <main>
      <NotionPage recordMap={recordMap} />
    </main>
  );
}
