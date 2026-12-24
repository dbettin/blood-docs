# wikillm

วิกิบุคคล (personal wiki) สไตล์ Obsidian ที่รันด้วยภาษา [Blood](https://blood-lang.org) —
เก็บบันทึกเป็นไฟล์ Markdown, ทำดัชนี RAG และใช้ LLM ช่วยตัดทอนข้อมูลซ้ำซ้อน

A personal wiki in the spirit of Obsidian, written in the [Blood](https://blood-lang.org)
language: markdown vault, RAG indexing, and LLM-assisted data pruning.

## สถานะ / Status

**v0.2 (pre-alpha)** — คำสั่ง `list`, `index`, `search` (คีย์เวิร์ด), `ask` (RAG) และ `prune`
(เสนอรวมบันทึกซ้ำ) พร้อมใช้แล้ว — `ask`/`prune` ต้องมี API key; เทสต์ผ่าน 12/12

## การใช้งาน / Usage

```sh
blood build wikillm.main -o wikillm

./wikillm list              # รายการบันทึกในคลัง
./wikillm index             # สแกนคลัง สร้าง .wikillm/index.json
./wikillm search <query>    # ค้นหาคีย์เวิร์ด (รองรับไทย)
./wikillm ask <question>    # ถาม-ตอบโดยอ้างอิงบันทึกในคลัง (RAG, ต้องมี API key)
./wikillm prune             # LLM ช่วยหาบันทึกซ้ำและเสนอวิธีรวม (ต้องมี API key)
```

### ตัวแปรแวดล้อม / Environment

| ตัวแปร | ความหมาย | ค่าเริ่มต้น |
|---|---|---|
| `WIKILLM_VAULT` | โฟลเดอร์คลังบันทึก | `./vault` |
| `WIKILLM_API_KEY` | คีย์ API (หรือ `OPENAI_API_KEY`) | — |
| `WIKILLM_BASE_URL` | URL ของ API แบบ OpenAI-compatible | `https://api.openai.com/v1` |
| `WIKILLM_EMBED_MODEL` | โมเดล embeddings | `text-embedding-3-small` |
| `WIKILLM_CHAT_MODEL` | โมเดลแชท | `gpt-4o-mini` |

รองรับผู้ให้บริการทุกเจ้าที่เข้ากันได้กับ OpenAI API
(OpenAI, OpenRouter, Ollama, LM Studio ฯลฯ) ผ่าน `WIKILLM_BASE_URL`

## การพัฒนา / Development

ต้องการ [Blood](https://blood-lang.org) 0.0.19 และ Clang 16+:

```sh
blood check    # ตรวจโค้ด
blood test     # รันเทสต์
blood build wikillm.main -o wikillm
```

## สัญญา / License

[MIT](LICENSE)