import fs from "node:fs";
fs.writeFileSync(
  "requiem-lab/soundbank.js",
  "export const bank=" +
    JSON.stringify(
      Object.fromEntries(
        fs
          .readdirSync("public/audio")
          .filter((f) =>
            /^(punho|estalo|bainha|folego|uivo|fivela|fechos|folhas|invocar|iris|ruptura|cristais|impulso|rugido|trava|ferrolho|cravar|encaixe|frear|fecho|step|hit|hurt|select|shot|collect|chest|magic|level)\.mp3$/.test(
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
