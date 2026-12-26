export const load = (name: string) => {
  const i = new Image();
  i.src = "./" + name;
  return i;
};
export const hero = load("hero-small.png"),
  mobs = load("enemies.png");
