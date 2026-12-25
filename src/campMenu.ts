// Small pixel glyphs for the camp controls.
const marks = {
  coin: "..ooooo../.opppppo./opwwppppo/opwpooqpo/opwpooqpo/opqpooqpo/oppppppno/.onpppno./..onnno..",
  help: "..fffff../.fwdddff./.ff...ff./.....ff../....ff.../...ff..../...dd..../........./...ww....",
  settings:
    ".....fff...../.ff..fff..ff./.fffffffffff./..fffffffff../..fff...fff../ffff.....ffff/ffff.....ffff/ffff.....ffff/..fff...fff../..fffffffff../.fffffffffff./.dd..ddd..dd./.....ddd.....",
  cup: "..ppppppp../.oqwwppppo./ppqwppppppp/p.pwppppo.p/opoqqpppooo/.oonpppooo./...onnno.../....opo..../....opo..../...oppno.../..ppqqppp../..onnnnno..",
};
export function mark(name: keyof typeof marks) {
  const colors: Record<string, string> = {
    p: "#ffbd44",
    o: "#bd5d31",
    q: "#fff099",
    n: "#802e40",
    w: "#fffdf3",
    f: "#ffedcf",
    d: "#d8abcb",
  };
  const rows = marks[name].split("/"),
    size = Math.max(rows.length, ...rows.map((r) => r.length));
  return (
    '<svg class="mark" aria-hidden="true" viewBox="0 0 ' +
    size +
    " " +
    size +
    '" shape-rendering="crispEdges">' +
    rows
      .map((row, y) =>
        Array.from(row, (c, x) =>
          c === "."
            ? ""
            : '<rect x="' +
              x +
              '" y="' +
              y +
              '" width="1" height="1" fill="' +
              colors[c] +
              '"/>',
        ).join(""),
      )
      .join("") +
    "</svg>"
  );
}
