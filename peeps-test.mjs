import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import pkg from "react-peeps";
const Peep = pkg.default ?? pkg;
const s = renderToStaticMarkup(React.createElement(Peep,{body:"Shirt",hair:"ShortWavy",face:"Smile"}));
console.log(s.slice(0,1500)); console.log(s.length);
console.log((s.match(/<g/g)||[]).length, (s.match(/<path/g)||[]).length);
