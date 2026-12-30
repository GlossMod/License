import { ArrowRight, BookOpen, FilePenLine, Info, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { labels, type Locale } from './labels'
import './guide.css'

const codes = ['BY', 'NC', 'ND', 'NR', 'NP', 'PO', 'NH', 'NF', 'NAI', 'NAN'] as const
type Step = [title: string, description: string]
type GuideText = {
  intro: string
  scope: Step
  selection: Step
  release: Step
  previous: string
  glossary: string
  terms: Record<(typeof codes)[number], string>
}

const text: Record<Locale, GuideText> = {
  zh: {
    intro: '为你的 Mod 选择 GMPL 1.0，并在发布时标明适用的文件和权限。',
    scope: ['确认授权范围', '列出你有权授权的文件、目录和作品版本。原游戏、上游 Mod、第三方素材和代码仍适用各自的许可。保留作者、每位原作者的署名和对应的原始发布地址。'],
    selection: ['选择许可，核对条款', '先读摘要（Deed），再核对法律文本（Legal Code）。固定版只能从列表中选，不能拼接后缀或另改权限。其他组合请用 CUSTOM：八项默认均未授权，只有声明中明确标为 YES 的选项才生效。'],
    release: ['填写声明，随包发布', '写明作品和版本、许可人、日期、范围、排除内容、署名、原址及改动。下载前显著列出署名、来源、完整许可标识、重要限制和法律文本入口。随包附上填好的 GMPL-NOTICE.txt 和同版 legalcode.zh-hans.md。'],
    previous: '采用旧草案 GMPL-1.0 的作品不会自动换版，仍以发布时的文本和声明为准。',
    glossary: '许可标识速查',
    terms: {
      BY: '所有类型都须署名。单独的 BY 允许全部八项，包括商用、收费分发、AI 和 Anthropic 自用。',
      NC: '限非商业使用，也不允许收费分发。',
      ND: '不允许修改，包括仅供自用的汉化。',
      NR: '不得向他人提供文件，可分享原发布页链接。',
      NP: '不能随整合包分发，不影响单独转载。',
      PO: '只能随整合包分发，不能抽出单发。',
      NH: '不另设网盘、镜像等下载源。',
      NF: '可商用，但不能要求付款才能获取文件。',
      NAI: '不授权 AI 处理，包括推理、训练和评测。',
      NAN: '不授予 Anthropic 等主体自用许可。AI 获准时，独立用户的临时处理例外见第 6.3 条。',
    },
  },
  en: {
    intro: 'Choose GMPL 1.0 terms for your Mod and identify the files and permissions covered by the release.',
    scope: ['Identify what you can license', 'List the files, directories and version you have rights to license. The game, upstream Mods, third-party assets and code keep their own terms. Credit each author and original author with the corresponding release URL.'],
    selection: ['Check the terms', 'Read the Deed, then check the Legal Code. Use a listed fixed edition without combining suffixes or changing its rights. For other combinations, use CUSTOM. All eight options default to NO; only an explicit YES in the notice grants an option.'],
    release: ['Publish the notice and terms', 'Identify the Mod and version, licensor, date, scope, exclusions, credits, URLs and changes. Before download, display credits, sources, full license ID, key restrictions and a link to the terms. Include the completed GMPL-NOTICE.txt and matching legalcode.zh-hans.md in the release.'],
    previous: 'Works under the earlier GMPL-1.0 draft do not switch automatically. Their original terms and notice still apply.',
    glossary: 'License codes',
    terms: {
      BY: 'Attribution is always required. BY alone allows all eight uses, including commercial use, paid distribution, AI and Anthropic’s own use.',
      NC: 'Noncommercial use only. No paid distribution.',
      ND: 'No modifications, even private translations.',
      NR: 'Do not share files. Links to the original release page are allowed.',
      NP: 'No modpack distribution. Standalone sharing is unaffected.',
      PO: 'Distribute only in a modpack, never separately.',
      NH: 'No alternative download sources or mirrors.',
      NF: 'Commercial use is allowed, but access to files cannot require payment.',
      NAI: 'No AI processing, including inference, training or evaluation.',
      NAN: 'No rights for Anthropic’s own use. If AI is allowed, see §6.3 for the narrow temporary processing exception for independent users.',
    },
  },
  jp: {
    intro: 'Mod に適した GMPL 1.0 を選び、対象ファイルと許諾範囲を明記します。',
    scope: ['対象を確認する', '許諾する権利のあるファイルとバージョンを明記します。ゲーム本体、元の Mod、第三者の素材やコードには各自の条件が適用されます。作者と各原作者の名前および公開元 URL を残してください。'],
    selection: ['条件を確認する', '概要（Deed）を読み、法的条文（Legal Code）を確認します。固定版は一覧から選び、接尾辞や権限を変更しないでください。他の組み合わせには CUSTOM を使います。8 項目の初期値はすべて NO で、声明で明示した YES のみが有効です。'],
    release: ['声明と条文を同梱する', '作品名、バージョン、許諾者、日付、範囲、除外事項、クレジット、URL、変更点を記入します。ダウンロード前にクレジット、出典、完全な識別子、主な制限、条文へのリンクを示し、記入済みの GMPL-NOTICE.txt と同じ版の legalcode.zh-hans.md を同梱します。'],
    previous: '旧草案 GMPL-1.0 の作品は自動移行せず、公開時の条文と声明が引き続き適用されます。',
    glossary: '識別子の意味',
    terms: {
      BY: '全種類でクレジットが必須。BY 単独では商用、有料配布、AI、Anthropic 自身の利用を含む全 8 項目が許可されます。',
      NC: '非商用のみ。有料配布も不可。',
      ND: '個人用の翻訳を含め、改変不可。',
      NR: 'ファイルの再配布不可。公開元へのリンクは可。',
      NP: 'Mod パックでの配布不可。単独配布には影響しません。',
      PO: 'Mod パックでのみ配布可。単独配布不可。',
      NH: 'ミラーなど別のダウンロード元を設置できません。',
      NF: '商用利用可。ファイル取得に支払いを要求できません。',
      NAI: '推論、学習、評価などの AI 処理は不可。',
      NAN: 'Anthropic 自身の利用は不可。AI が許可される場合の独立ユーザーによる一時処理の例外は第 6.3 条を参照。',
    },
  },
  ko: {
    intro: 'Mod에 맞는 GMPL 1.0을 선택하고 파일과 허용 범위를 명시하세요.',
    scope: ['적용 범위 확인', '허락할 권리가 있는 파일과 버전을 명시하세요. 원본 게임, 상위 Mod, 제3자 자료와 코드는 각자의 라이선스를 따릅니다. 작성자와 모든 원작자의 이름과 각각의 원본 게시 URL을 보존하세요.'],
    selection: ['조건 확인', '요약(Deed)을 읽고 법률 원문(Legal Code)을 확인하세요. 고정판은 목록에서만 선택하며 접미사나 권한을 변경할 수 없습니다. 다른 조합은 CUSTOM을 사용하세요. 8개 항목은 기본값이 모두 NO이며 선언문에 명시한 YES만 유효합니다.'],
    release: ['선언문과 원문 배포', '작품명, 버전, 허락자, 날짜, 범위, 제외 사항, 저자, URL, 변경 내용을 기입하세요. 다운로드 전에 저자, 출처, 전체 식별자, 주요 제한과 원문 링크를 표시하고 완성한 GMPL-NOTICE.txt와 같은 판의 legalcode.zh-hans.md를 동봉하세요.'],
    previous: '이전 GMPL-1.0 초안은 자동으로 전환되지 않으며 공개 당시의 약관과 선언문이 적용됩니다.',
    glossary: '라이선스 기호',
    terms: {
      BY: '모든 유형에서 저자 표시가 필수입니다. BY 단독은 상업적 이용, 유료 배포, AI, Anthropic 자체 이용 등 8개 항목을 모두 허용합니다.',
      NC: '비상업적 이용만 허용하며 유료 배포는 불가합니다.',
      ND: '개인용 번역을 포함한 수정 불가.',
      NR: '파일 재배포 불가. 원본 게시 링크 공유는 가능.',
      NP: 'Mod 팩 배포 불가. 단독 배포에는 영향 없음.',
      PO: 'Mod 팩으로만 배포 가능. 단독 배포 불가.',
      NH: '별도 다운로드 경로나 미러 개설 불가.',
      NF: '상업적 이용은 가능하나 파일 제공 대가를 요구할 수 없습니다.',
      NAI: '추론, 훈련, 평가 등 AI 처리 불가.',
      NAN: 'Anthropic 자체 이용 불가. AI 허용 시 독립 사용자의 일시적 처리 예외는 제6.3조 참조.',
    },
  },
  es: {
    intro: 'Elige los términos de GMPL 1.0 para tu Mod e indica los archivos y permisos incluidos.',
    scope: ['Define el alcance', 'Indica los archivos y la versión que puedes licenciar. El juego, los Mods de origen, los materiales y el código de terceros conservan sus licencias. Incluye los créditos y enlaces de publicación de cada autor y autor original.'],
    selection: ['Comprueba las condiciones', 'Lee el resumen (Deed) y el texto legal (Legal Code). Elige una edición fija de la lista sin combinar sufijos ni modificar permisos. Para otras combinaciones usa CUSTOM: las ocho opciones empiezan en NO y solo se concede lo marcado expresamente con YES en el aviso.'],
    release: ['Publica el aviso y los términos', 'Indica obra, versión, licenciante, fecha, alcance, exclusiones, créditos, enlaces y cambios. Antes de la descarga muestra créditos, fuentes, identificador completo, restricciones clave y enlace al texto legal. Adjunta GMPL-NOTICE.txt completado y el legalcode.zh-hans.md de esa edición.'],
    previous: 'Las obras bajo el borrador anterior GMPL-1.0 no cambian automáticamente. Rigen el texto y el aviso originales.',
    glossary: 'Códigos de licencia',
    terms: {
      BY: 'La atribución es obligatoria. BY solo permite los ocho usos, incluidos el comercial, la distribución de pago, la IA y el uso propio de Anthropic.',
      NC: 'Solo uso no comercial. Sin distribución de pago.',
      ND: 'Sin modificaciones, ni siquiera traducciones privadas.',
      NR: 'Sin redistribuir archivos. Se puede enlazar la publicación original.',
      NP: 'No distribuir en paquetes de Mods. No afecta a la distribución individual.',
      PO: 'Solo dentro de paquetes de Mods, nunca por separado.',
      NH: 'No crear otras fuentes de descarga ni réplicas.',
      NF: 'Se permite el uso comercial, pero no exigir pago por los archivos.',
      NAI: 'Sin procesamiento con IA, incluida inferencia, entrenamiento y evaluación.',
      NAN: 'Sin uso propio de Anthropic. Si se permite IA, véase §6.3 sobre procesamiento temporal para usuarios independientes.',
    },
  },
  fr: {
    intro: 'Choisissez les conditions GMPL 1.0 de votre Mod et précisez les fichiers et les droits concernés.',
    scope: ['Définir le périmètre', 'Précisez les fichiers et la version que vous pouvez concéder sous licence. Le jeu, les Mods sources, les ressources et le code tiers gardent leurs licences. Conservez les crédits et les liens de publication de chaque auteur et créateur d’origine.'],
    selection: ['Vérifier les conditions', 'Lisez le résumé (Deed), puis le texte juridique (Legal Code). Choisissez une édition fixe de la liste sans combiner les suffixes ni modifier les droits. Sinon, utilisez CUSTOM : les huit options sont à NO par défaut. Seul un YES explicite dans l’avis accorde une option.'],
    release: ['Joindre l’avis et le texte', 'Indiquez œuvre, version, concédant, date, périmètre, exclusions, crédits, liens et modifications. Avant le téléchargement, affichez les crédits, les sources, l’identifiant complet, les restrictions principales et un lien vers le texte juridique. Joignez GMPL-NOTICE.txt rempli et le fichier legalcode.zh-hans.md de cette édition.'],
    previous: 'Les œuvres sous l’ancien projet GMPL-1.0 ne changent pas automatiquement. Le texte et l’avis d’origine restent applicables.',
    glossary: 'Codes de licence',
    terms: {
      BY: 'Crédits obligatoires. BY seul autorise les huit usages, dont l’usage commercial, la distribution payante, l’IA et l’usage propre à Anthropic.',
      NC: 'Usage non commercial uniquement. Aucune distribution payante.',
      ND: 'Aucune modification, même une traduction privée.',
      NR: 'Aucun partage de fichiers. Lien vers la publication d’origine autorisé.',
      NP: 'Pas de distribution en pack. Le partage séparé reste possible.',
      PO: 'Distribution uniquement en pack de Mods, jamais séparément.',
      NH: 'Aucune autre source de téléchargement ni miroir.',
      NF: 'Usage commercial permis, sans exiger de paiement pour les fichiers.',
      NAI: 'Aucun traitement par IA, y compris inférence, entraînement et évaluation.',
      NAN: 'Aucun usage propre à Anthropic. Si l’IA est permise, voir §6.3 pour le traitement temporaire des utilisateurs indépendants.',
    },
  },
  de: {
    intro: 'Wähle die GMPL-1.0-Bedingungen für deine Mod und benenne die erfassten Dateien und Rechte.',
    scope: ['Umfang bestimmen', 'Nenne die Dateien und die Version, für die du Rechte vergeben darfst. Für das Spiel, frühere Mods sowie fremde Inhalte und Code gelten deren eigene Lizenzen. Behalte alle Urhebernamen und die jeweiligen ursprünglichen Veröffentlichungslinks bei.'],
    selection: ['Bedingungen prüfen', 'Lies die Zusammenfassung (Deed) und den Rechtstext (Legal Code). Wähle eine feste Variante aus der Liste, ohne Kürzel zu kombinieren oder Rechte zu ändern. Sonst nutze CUSTOM: Alle acht Optionen stehen auf NO. Nur ein ausdrückliches YES im Hinweis gewährt das jeweilige Recht.'],
    release: ['Hinweis und Text beilegen', 'Nenne Werk, Version, Lizenzgeber, Datum, Umfang, Ausnahmen, Urheber, Links und Änderungen. Zeige vor dem Download Urheber, Quellen, vollständige Lizenzkennung, wichtige Einschränkungen und einen Link zum Rechtstext. Lege die ausgefüllte GMPL-NOTICE.txt und die zugehörige legalcode.zh-hans.md bei.'],
    previous: 'Werke unter dem früheren Entwurf GMPL-1.0 wechseln nicht automatisch. Der ursprüngliche Text und Hinweis gelten weiter.',
    glossary: 'Lizenzkürzel',
    terms: {
      BY: 'Namensnennung ist Pflicht. BY allein erlaubt alle acht Nutzungen, auch kommerzielle Nutzung, kostenpflichtige Weitergabe, KI und Eigennutzung durch Anthropic.',
      NC: 'Nur nichtkommerziell. Keine kostenpflichtige Weitergabe.',
      ND: 'Keine Änderungen, auch keine privaten Übersetzungen.',
      NR: 'Keine Dateiweitergabe. Links zur Originalseite sind erlaubt.',
      NP: 'Keine Weitergabe in Modpacks. Einzelweitergabe bleibt unberührt.',
      PO: 'Nur in Modpacks weitergeben, nie einzeln.',
      NH: 'Keine weiteren Downloadquellen oder Spiegelserver.',
      NF: 'Kommerzielle Nutzung erlaubt, aber keine Zahlung für Dateizugriff verlangen.',
      NAI: 'Keine KI-Verarbeitung, einschließlich Inferenz, Training und Auswertung.',
      NAN: 'Keine Eigennutzung durch Anthropic. Bei erlaubter KI siehe §6.3 zur vorübergehenden Verarbeitung für unabhängige Nutzer.',
    },
  },
  pt: {
    intro: 'Escolha os termos da GMPL 1.0 para o seu Mod e indique os arquivos e permissões abrangidos.',
    scope: ['Defina o escopo', 'Liste os arquivos e a versão que você pode licenciar. O jogo, os Mods de origem, os recursos e o código de terceiros mantêm suas licenças. Preserve os créditos e os links de publicação de cada autor e autor original.'],
    selection: ['Confira os termos', 'Leia o resumo (Deed) e o texto legal (Legal Code). Escolha uma edição fixa da lista sem combinar sufixos nem alterar permissões. Para outras combinações, use CUSTOM: as oito opções começam em NO e só valem quando marcadas expressamente com YES no aviso.'],
    release: ['Inclua o aviso e os termos', 'Indique obra, versão, licenciante, data, escopo, exclusões, créditos, links e alterações. Antes do download, mostre créditos, fontes, identificador completo, principais restrições e link para o texto legal. Inclua GMPL-NOTICE.txt preenchido e o arquivo legalcode.zh-hans.md da mesma edição.'],
    previous: 'Obras sob a minuta anterior GMPL-1.0 não mudam automaticamente. O texto e o aviso originais continuam valendo.',
    glossary: 'Códigos da licença',
    terms: {
      BY: 'Atribuição obrigatória. BY sozinho permite os oito usos, inclusive uso comercial, distribuição paga, IA e uso próprio da Anthropic.',
      NC: 'Apenas uso não comercial. Sem distribuição paga.',
      ND: 'Sem modificações, mesmo traduções privadas.',
      NR: 'Sem repasse de arquivos. Links para a publicação original são permitidos.',
      NP: 'Sem distribuição em pacotes de Mods. Não afeta o envio separado.',
      PO: 'Distribuição só em pacotes de Mods, nunca separadamente.',
      NH: 'Sem novas fontes de download ou espelhos.',
      NF: 'Uso comercial permitido, mas sem exigir pagamento pelos arquivos.',
      NAI: 'Sem processamento por IA, incluindo inferência, treinamento e avaliação.',
      NAN: 'Sem uso próprio da Anthropic. Se a IA for permitida, consulte §6.3 sobre o processamento temporário para usuários independentes.',
    },
  },
  ru: {
    intro: 'Выберите условия GMPL 1.0 для своего мода и укажите, на какие файлы они распространяются.',
    scope: ['Определите область действия', 'Перечислите файлы и версию, на которые вы вправе выдать лицензию. Для игры, исходных модов, сторонних материалов и кода сохраняются их условия. Укажите всех авторов, включая авторов исходных работ, и ссылки на их публикации.'],
    selection: ['Проверьте условия', 'Прочтите краткое описание (Deed) и юридический текст (Legal Code). Выберите готовый вариант из списка, не меняя суффиксы и права. Для других сочетаний используйте CUSTOM: все восемь опций по умолчанию имеют значение NO, разрешение даёт только явная отметка YES в уведомлении.'],
    release: ['Приложите уведомление и текст', 'Укажите работу, версию, лицензиара, дату, состав, исключения, авторов, ссылки и изменения. До скачивания покажите авторов, источники, полный идентификатор, важные ограничения и ссылку на условия. Приложите заполненный GMPL-NOTICE.txt и соответствующий legalcode.zh-hans.md.'],
    previous: 'Работы по прежнему проекту GMPL-1.0 не переходят на новую версию автоматически. Сохраняются исходные условия и уведомление.',
    glossary: 'Коды лицензии',
    terms: {
      BY: 'Авторство указывать обязательно. BY без суффиксов разрешает все восемь видов использования, включая коммерческое, платное распространение, ИИ и собственное использование Anthropic.',
      NC: 'Только некоммерческое использование. Без платного распространения.',
      ND: 'Без изменений, даже перевода для себя.',
      NR: 'Файлы передавать нельзя. Можно дать ссылку на исходную публикацию.',
      NP: 'Нельзя включать в сборки. Отдельное распространение не затронуто.',
      PO: 'Только в составе сборки, не отдельно.',
      NH: 'Без дополнительных источников загрузки и зеркал.',
      NF: 'Коммерческое использование допустимо, но нельзя требовать плату за файлы.',
      NAI: 'Без обработки ИИ, включая инференс, обучение и оценку.',
      NAN: 'Не для собственных нужд Anthropic. Если ИИ разрешён, исключение для временной обработки независимыми пользователями описано в п. 6.3.',
    },
  },
  id: {
    intro: 'Pilih ketentuan GMPL 1.0 untuk Mod Anda dan jelaskan berkas serta izin yang tercakup.',
    scope: ['Tentukan cakupan', 'Cantumkan berkas dan versi yang berhak Anda lisensikan. Gim asli, Mod sumber, aset dan kode pihak ketiga tetap mengikuti lisensinya masing-masing. Pertahankan nama setiap pembuat dan pencipta asli beserta tautan rilis masing-masing.'],
    selection: ['Periksa ketentuan', 'Baca ringkasan (Deed) dan naskah hukum (Legal Code). Pilih edisi tetap dari daftar tanpa menggabungkan akhiran atau mengubah izin. Untuk kombinasi lain gunakan CUSTOM. Nilai awal kedelapan opsi adalah NO; hanya YES yang dinyatakan secara tegas dalam pemberitahuan yang memberikan izin.'],
    release: ['Sertakan pemberitahuan dan naskah hukum', 'Cantumkan karya, versi, pemberi lisensi, tanggal, cakupan, pengecualian, kredit, tautan dan perubahan. Sebelum pengunduhan, tampilkan kredit, sumber, pengenal lisensi lengkap, batasan penting dan tautan naskah hukum. Sertakan GMPL-NOTICE.txt yang telah diisi dan legalcode.zh-hans.md dari edisi yang sama.'],
    previous: 'Karya yang memakai draf lama GMPL-1.0 tidak beralih otomatis. Naskah dan pemberitahuan saat rilis tetap berlaku.',
    glossary: 'Kode lisensi',
    terms: {
      BY: 'Atribusi selalu wajib. BY tanpa akhiran mengizinkan kedelapan penggunaan, termasuk penggunaan komersial, distribusi berbayar, AI dan penggunaan oleh Anthropic untuk kepentingan sendiri.',
      NC: 'Hanya untuk penggunaan nonkomersial. Distribusi berbayar tidak diizinkan.',
      ND: 'Tidak boleh dimodifikasi, termasuk diterjemahkan untuk penggunaan pribadi.',
      NR: 'Tidak boleh membagikan berkas. Tautan ke halaman rilis asli boleh dibagikan.',
      NP: 'Tidak boleh didistribusikan dalam paket Mod. Distribusi terpisah tidak terpengaruh.',
      PO: 'Hanya boleh didistribusikan dalam paket Mod, bukan secara terpisah.',
      NH: 'Tidak boleh menambah sumber unduhan atau situs cermin.',
      NF: 'Penggunaan komersial diizinkan, tetapi akses berkas tidak boleh mensyaratkan pembayaran.',
      NAI: 'Tidak boleh diproses oleh AI, termasuk inferensi, pelatihan dan evaluasi.',
      NAN: 'Anthropic tidak mendapat izin untuk kepentingannya sendiri. Jika AI diizinkan, lihat pasal 6.3 untuk pengecualian pemrosesan sementara bagi pengguna independen.',
    },
  },
  it: {
    intro: 'Scegli le condizioni GMPL 1.0 per la tua Mod e specifica i file e i permessi coperti.',
    scope: ['Definisci l’ambito', 'Indica i file e la versione che puoi concedere in licenza. Il gioco, le Mod di origine, le risorse e il codice di terzi conservano le proprie licenze. Mantieni i crediti e gli URL di pubblicazione per ogni autore e autore originale.'],
    selection: ['Controlla le condizioni', 'Leggi la sintesi (Deed) e il testo legale (Legal Code). Scegli un’edizione fissa dall’elenco senza combinare suffissi o cambiare i permessi. Per altre combinazioni usa CUSTOM: le otto opzioni partono da NO e valgono solo se indicate espressamente con YES nell’avviso.'],
    release: ['Allega avviso e condizioni', 'Indica opera, versione, licenziante, data, ambito, esclusioni, crediti, URL e modifiche. Prima del download mostra crediti, fonti, identificatore completo, restrizioni principali e link al testo legale. Allega GMPL-NOTICE.txt compilato e il file legalcode.zh-hans.md della stessa edizione.'],
    previous: 'Le opere sotto la bozza precedente GMPL-1.0 non cambiano automaticamente. Restano validi il testo e l’avviso originali.',
    glossary: 'Codici di licenza',
    terms: {
      BY: 'Attribuzione obbligatoria. BY da solo ammette tutti gli otto usi, inclusi uso commerciale, distribuzione a pagamento, IA e uso proprio di Anthropic.',
      NC: 'Solo uso non commerciale. Niente distribuzione a pagamento.',
      ND: 'Nessuna modifica, nemmeno traduzioni private.',
      NR: 'Non condividere i file. È consentito il link alla pagina originale.',
      NP: 'Niente pacchetti di Mod. La distribuzione separata non cambia.',
      PO: 'Distribuzione solo in pacchetti di Mod, mai separatamente.',
      NH: 'Nessuna fonte di download alternativa o mirror.',
      NF: 'Uso commerciale ammesso, ma senza richiedere pagamenti per i file.',
      NAI: 'Nessuna elaborazione con IA, inclusi inferenza, addestramento e valutazione.',
      NAN: 'Nessun uso proprio di Anthropic. Se l’IA è ammessa, vedi §6.3 per l’elaborazione temporanea degli utenti indipendenti.',
    },
  },
}

export default function Guide({ lang }: { lang: Locale }) {
  const t = text[lang]
  const ui = labels[lang]
  return (
    <div className="wrap subpage guide">
      <h1 className="page-title">{ui.guide}</h1>
      <p className="lead">{t.intro}</p>
      <div className="guide-layout">
        <div>
          <ol className="guide-steps">
            {[t.scope, t.selection, t.release].map(([title, description], index) => (
              <li key={title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                  {index === 1 && <Link className="btn secondary" to={`/${lang}/choose/`}>
                    <SlidersHorizontal size={16} aria-hidden />{ui.choose}
                  </Link>}
                  {index === 2 && <Link className="btn primary" to={`/${lang}/notice/`}>
                    <FilePenLine size={16} aria-hidden />{ui.notice}
                  </Link>}
                </div>
              </li>
            ))}
          </ol>
          <aside className="guide-note">
            <Info size={17} aria-hidden />
            <div>{t.previous} {ui.disclaimer}</div>
          </aside>
        </div>
        <section className="guide-glossary">
          <h2><BookOpen size={19} aria-hidden />{t.glossary}</h2>
          <dl>
            {codes.map((code) => (
              <div key={code}><dt>{code}</dt><dd>{t.terms[code]}</dd></div>
            ))}
          </dl>
          <Link to={`/${lang}/#compare`}>{ui.compare}<ArrowRight size={16} aria-hidden /></Link>
        </section>
      </div>
    </div>
  )
}
