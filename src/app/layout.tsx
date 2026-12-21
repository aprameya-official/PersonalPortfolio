import LayoutMain from "@/components/layouts/layout-main";
import Home from "./(site)/page";
import About from "./(site)/about/page";
import Projects from "./(site)/projects/page";
import NotFound from "./not-found";

export default function App({ path }: { path: string }) {
  const Page = path === "/" ? Home : path === "/about" ? About : path === "/projects" ? Projects : null;
  if (!Page) return <NotFound />;
  return (
    <LayoutMain pathname={path}>
      <Page />
    </LayoutMain>
  );
}
