import axios from "axios";
import { buildN8nUrl } from "@/lib/env";

const api = axios.create({
  baseURL: buildN8nUrl(""),
  headers: {
    "Content-Type": "application/json",
  },
});

export { api };
