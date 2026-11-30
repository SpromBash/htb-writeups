// Plugin rehype: quita el primer <h1> del Markdown de los writeups.
// La página lo pinta en su cabecera (con el mismo id), así no hay dos H1 (accesibilidad y SEO).
// El archivo README.md no se toca: en GitHub se sigue viendo con su título.
export default function rehypeStripH1() {
  return (tree) => {
    const i = tree.children.findIndex((n) => n.type === "element" && n.tagName === "h1");
    if (i !== -1) tree.children.splice(i, 1);
  };
}
