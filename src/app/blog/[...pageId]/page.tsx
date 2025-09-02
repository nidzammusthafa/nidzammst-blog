import { getNotionPage } from "@/lib/notion";
import { ExtendedRecordMap } from "notion-types";
import "react-notion-x/src/styles.css";
import "prismjs/themes/prism-coy.css";
import { Metadata } from "next";
import { NotionPage } from "@/components/pages/NotionPage";
import TOC from "@/components/ui/TOC";

// Ganti dengan fungsi yang mengambil ID dari database Notion
// Untuk demo ini, kita akan menggunakan satu ID statis
const getStaticPageIds = async (): Promise<string[]> => {
  // TODO: Implementasi logika untuk mengambil semua ID halaman dari database Notion
  // Contoh: const postIds = await getPostIdsFromNotionDatabase();
  return [process.env.NOTION_PAGE_ID || ""];
};

// Fungsi ini menggantikan `getStaticPaths`
export async function generateStaticParams() {
  const pageIds = await getStaticPageIds();
  return pageIds.map((pageId) => ({
    pageId: [pageId.replace(/-/g, "")],
  }));
}

interface PageProps {
  params: {
    pageId: string[];
  };
}

// Fungsi ini menggantikan `getStaticProps`
async function fetchPageData(pageId: string) {
  try {
    const recordMap = await getNotionPage(pageId);
    return recordMap;
  } catch (error) {
    console.error("Gagal mengambil data halaman Notion:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { pageId } = await params;
  const recordMap = await fetchPageData(pageId[0]);
  const title =
    recordMap?.block?.[pageId[0]]?.value?.properties?.title?.[0]?.[0] ||
    "Blog Notion";
  const description =
    recordMap?.block?.[pageId[0]]?.value?.properties?.description?.[0]?.[0] ||
    "Blog yang dibuat dengan Next.js dan Notion";

  return {
    title,
    description,
  };
}

export default async function NotionPageDynamic({ params }: PageProps) {
  const { pageId } = await params;
  const recordMap: ExtendedRecordMap | null = await fetchPageData(pageId[0]);

  if (!recordMap) {
    return (
      <div className="flex items-center justify-center min-h-screen dark:bg-gray-900 dark:text-gray-100">
        <p>
          Halaman tidak dapat dimuat. Silakan periksa ID halaman atau izin
          Notion.
        </p>
      </div>
    );
  }

  return (
    <main className="dark:bg-gray-900 dark:text-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto flex justify-between p-4">
        <TOC recordMap={recordMap} />
        <NotionPage recordMap={recordMap} />
      </div>
    </main>
  );
}
