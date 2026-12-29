import type { Metadata } from "next";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import GalleryExperience from "../../components/gallery/GalleryExperience";

export const metadata: Metadata = {
  title: "Results & Gallery",
  description:
    "Explore student selection-related achievements and academy photographs from Digha Physical Academy, Patna.",
};

export default function ResultsGalleryPage() {
  return (
    <>
      <Header />
      <main>
        <GalleryExperience />
      </main>
      <Footer />
    </>
  );
}