import { Footer } from "../headerAndFooter/Footer";
import { Navbar } from "../headerAndFooter/Navbar";
import { Carousel } from "./Carousel";
import { ExploreTopBooks } from "./ExploreTopBooks";
import { Heros } from "./Heros";
import { LibraryServices } from "./LibraryServices";


export function HomePage() {
  return (
    <div>
    <ExploreTopBooks/>
    <Carousel/>
    <Heros/>
    <LibraryServices/>
    </div>
  );
}

export default HomePage;
