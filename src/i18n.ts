import i18next from "i18next";

i18next.init({
  lng: "ru",
  debug: true,
  resources: {
    ru: {
      translation: {
        Pie1: "Вы выиграли {{discount}}% скидку на категорию овощи и фрукты!",
        Pie2: "Вы выиграли {{discount}}% скидку на кондитерские изделия!",
        Pie3: "Вы выиграли {{discount}}% скидку на молочную продукцию!",
        Pie4: "Вы выиграли {{discount}}% скидку на мясную продукцию!",
      },
    },
  },
});
