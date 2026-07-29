import aws from "../assets/site-icons/aws.svg";
import discord from "../assets/site-icons/discord.svg";
import facebook from "../assets/site-icons/facebook.svg";
import figma from "../assets/site-icons/figma.svg";
import firefox from "../assets/site-icons/firefox.svg";
import github from "../assets/site-icons/github.svg";
import gmail from "../assets/site-icons/gmail.svg";
import google from "../assets/site-icons/google.svg";
import instagram from "../assets/site-icons/instagram.svg";
import linkedin from "../assets/site-icons/linkedin.svg";
import microsoft from "../assets/site-icons/microsoft.svg";
import openai from "../assets/site-icons/openai.svg";
import pinterest from "../assets/site-icons/pinterest.svg";
import reddit from "../assets/site-icons/reddit.svg";
import slack from "../assets/site-icons/slack.svg";
import spotify from "../assets/site-icons/spotify.svg";
import telegram from "../assets/site-icons/telegram.svg";
import tiktok from "../assets/site-icons/tiktok.svg";
import twitter from "../assets/site-icons/twitter.svg";
import whatsapp from "../assets/site-icons/whatsapp.svg";
import x from "../assets/site-icons/X.svg";
import zoom from "../assets/site-icons/zoom.svg";

const iconMap = {
  aws,
  discord,
  facebook,
  figma,
  firefox,
  github,
  gmail,
  google,
  instagram,
  linkedin,
  microsoft,
  openai,
  pinterest,
  reddit,
  slack,
  spotify,
  telegram,
  tiktok,
  twitter,
  whatsapp,
  x,
  zoom,
};

const aliases = {
  chatgpt: "openai",
  mozilla: "firefox",
  teams: "microsoft",
  x: "x",
};

export function getSiteIcon(site) {
  if (!site) return null;

  let key = site
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .replace(/\.(com|org|net|io|app|dev|ai|co|us|me|gg|tv|so)$/i, "");

  key = aliases[key] || key;

  return iconMap[key] || null;
}
