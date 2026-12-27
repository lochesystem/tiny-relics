import fs from "node:fs";
fs.writeFileSync(
  "lab/soundbank.js",
  "export const bank=" +
    JSON.stringify(
      Object.fromEntries(
        fs
          .readdirSync("public/audio")
          .filter((f) =>
            /^(impulso|rugido|trava|ferrolho|cravar|encaixe|frear|fecho|step|hit|hurt|select|shot|collect|chest|magic|level)\.mp3$/.test(
              f,
            ),
          )
          .map((f) => [
            f.slice(0, -4),
            fs.readFileSync("public/audio/" + f).toString("base64"),
          ]),
      ),
    ),
);
