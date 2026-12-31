FROM node:22-alpine

WORKDIR /app
COPY server.mjs LICENSE ./
COPY public ./public
COPY lib ./lib
COPY tools/reassemble-tiku.mjs tools/build-skill-bundles.mjs tools/seed-skills.mjs ./tools/
COPY ref-skills/huasheng13-skill-master ./ref-skills/huasheng13-skill-master
COPY ref-skills/Shenlun.skill-master ./ref-skills/Shenlun.skill-master
COPY tiku.db.part-* materials.db tiku-index.db ./
RUN node tools/build-skill-bundles.mjs && node tools/reassemble-tiku.mjs && rm -f tiku.db.part-* \
 && node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('/app/tiku.db');db.exec('PRAGMA journal_mode=DELETE');db.close();" \
 && chmod 644 tiku.db materials.db tiku-index.db \
 && mkdir -p /data && ln -s /data/practice.db /app/practice.db

ENV AI_CONFIG_DB=/data/ai-config.db
EXPOSE 3000
CMD ["sh", "-c", "node tools/seed-skills.mjs && exec node server.mjs 3000"]
