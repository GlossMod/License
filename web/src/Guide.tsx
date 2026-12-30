import { ArrowRight, BookOpen, FilePenLine, Info, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BadgeEmbed } from './BadgeEmbed'
import { licenses } from './data'
import { labels, type Locale } from './labels'
import './guide.css'

const example = licenses.find(item => item.code === 'BY-NC-NAI-NAN')!
const codes = ['BY', 'NC', 'ND', 'NR', 'NP', 'PO', 'NH', 'NF', 'NAI', 'NAN'] as const
type Step = [title: string, description: string]
type GuideText = {
  intro: string
  selection: Step
  copy: Step
  example: string
  release: Step
  bundle: Step
  previous: string
  glossary: string
  terms: Record<(typeof codes)[number], string>
}

const text: Record<Locale, GuideText> = {
  zh: {
    intro: '在 Mod 发布页放一枚许可徽章，玩家点击就能阅读对应版本的摘要。你无需在页面上手动维护整篇条款。',
    selection: ['选择许可', '在许可选择器中选出你愿意开放的权限，再核对摘要和法律文本。固定版的权限不能改动；其他组合请用 CUSTOM，只有声明中明确标为 YES 的选项才获授权。'],
    copy: ['复制带链接的 SVG 徽章', '根据发布平台支持的格式，在选择器中直接复制 HTML 或 Markdown 代码。代码已包含徽章图片和摘要链接。'],
    example: '示例',
    release: ['嵌入发布页', '将代码粘贴到 Mod 介绍或 README，预览并点击徽章核对链接。下载前还须显著列出作者和原作者署名、各自的作品原址、完整许可标识、重要限制及法律文本入口。'],
    bundle: ['随包附上声明和法律文本', '徽章不能代替授权声明。填写作品名和作者即可生成 GMPL-NOTICE.txt，网址选填，日期自动填入。请在发布页或随包说明中标明作品版本和授权范围，将声明与对应的 legalcode.zh-hans.md 随包附上，无需手动维护长文。'],
    previous: '采用旧版 GMPL-1.0 的作品仍适用发布时的条款和声明。',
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
    intro: 'Add a clickable badge to your Mod page. Players can open the matching Deed without you having to maintain a separate copy of the terms.',
    selection: ['Choose a license', 'Select the uses you want to allow in the license chooser, then check the Deed and Legal Code. Fixed editions cannot be changed. For other combinations, choose CUSTOM. Only options explicitly marked YES in the notice are granted.'],
    copy: ['Copy the linked SVG badge', 'Copy the HTML or Markdown snippet directly from the chooser, depending on what your platform supports. It includes the badge and a link to the Deed.'],
    example: 'Example',
    release: ['Embed it on your release page', 'Paste the code into the Mod description or README. Preview the page and test the link. Before download, prominently display all author and upstream credits, their release URLs, the full license ID, key restrictions and a link to the Legal Code.'],
    bundle: ['Include the notice and Legal Code', 'A badge does not replace the notice. Enter the Mod name and author to generate GMPL-NOTICE.txt. The URL is optional and the date is filled in automatically. Specify the version and scope on the release page or in the bundled notes. Include the notice and matching legalcode.zh-hans.md without rewriting the terms.'],
    previous: 'Releases under the earlier GMPL-1.0 keep their original terms and notice.',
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
    intro: 'Mod の公開ページにバッジを貼ると、クリックで該当版の概要が開きます。条文をページ上で別途管理する必要はありません。',
    selection: ['ライセンスを選ぶ', 'ライセンス選択画面で許諾する用途を選び、概要と本文を確認します。固定版の条件は変更できません。ほかの組み合わせには CUSTOM を使い、声明で明示的に YES とした項目のみを許諾します。'],
    copy: ['リンク付き SVG バッジをコピーする', '公開先が対応する形式に合わせて、選択画面から HTML または Markdown のコードをコピーします。バッジと概要へのリンクが含まれています。'],
    example: '例',
    release: ['公開ページに埋め込む', 'Mod の説明欄か README に貼り付け、プレビューでリンク先を確認します。ダウンロード前に作者と各原作者の名前、各公開元 URL、完全なライセンス識別子、主な制限、本文へのリンクを目立つ場所に示します。'],
    bundle: ['声明と本文を同梱する', 'バッジは許諾声明の代わりにはなりません。作品名と作者名で GMPL-NOTICE.txt を生成できます。URL は任意で、日付は自動入力されます。公開ページか同梱の説明に作品のバージョンと許諾範囲を明記し、声明と対応する legalcode.zh-hans.md を同梱してください。条文の書き写しは不要です。'],
    previous: '旧版 GMPL-1.0 の作品には、公開時の条文と声明が引き続き適用されます。',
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
    intro: '모드 배포 페이지에 배지를 넣으면 사용자가 클릭해 해당 버전의 요약을 볼 수 있습니다. 페이지에서 약관 전문을 따로 관리할 필요가 없습니다.',
    selection: ['라이선스 선택', '라이선스 선택 화면에서 허용할 용도를 고르고 요약과 전문을 확인하세요. 고정판의 권한은 바꿀 수 없습니다. 다른 조합에는 CUSTOM을 사용하세요. 사용 허가서에 YES라고 명시한 항목만 허용됩니다.'],
    copy: ['링크가 포함된 SVG 배지 복사', '게시 플랫폼에 맞춰 선택 화면에서 HTML 또는 Markdown 코드를 바로 복사하세요. 배지 이미지와 요약 링크가 함께 들어 있습니다.'],
    example: '예시',
    release: ['배포 페이지에 삽입', '모드 설명이나 README에 코드를 붙여 넣고 미리 보기에서 링크를 확인하세요. 다운로드 전에 제작자와 각 원작자의 이름, 각 작품의 원본 주소, 전체 라이선스 식별자, 주요 제한 사항과 전문 링크를 눈에 띄게 표시하세요.'],
    bundle: ['사용 허가서와 전문 첨부', '배지는 사용 허가서를 대신하지 않습니다. 작품명과 제작자 이름을 입력하면 GMPL-NOTICE.txt가 생성됩니다. URL은 선택 사항이며 날짜는 자동으로 입력됩니다. 배포 페이지나 동봉한 안내문에 작품 버전과 허용 범위를 명시하고 허가서와 해당 legalcode.zh-hans.md를 함께 배포하세요. 약관 전문을 따로 작성할 필요는 없습니다.'],
    previous: '이전 버전 GMPL-1.0의 작품에는 배포 당시의 약관과 사용 허가서가 적용됩니다.',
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
    intro: 'Añade una insignia a la página del mod. Un clic abre el resumen de esa licencia sin que tengas que mantener otra copia de los términos.',
    selection: ['Elige una licencia', 'Selecciona los usos que quieres permitir y revisa el resumen y el texto legal. Las ediciones fijas no se pueden modificar. Para otras combinaciones, elige CUSTOM: solo se conceden las opciones indicadas expresamente con YES en el aviso.'],
    copy: ['Copia la insignia SVG con enlace', 'Copia el código HTML o Markdown directamente desde el selector, según lo que admita tu plataforma. Incluye la imagen y el enlace al resumen.'],
    example: 'Ejemplo',
    release: ['Insértala en la página de publicación', 'Pega el código en la descripción del mod o en el README y prueba el enlace en la vista previa. Antes de la descarga, destaca los créditos de todos los autores y autores originales, sus URL, el identificador completo, las restricciones clave y un enlace al texto legal.'],
    bundle: ['Adjunta el aviso y el texto legal', 'La insignia no sustituye al aviso. Escribe el nombre del mod y el autor para generar GMPL-NOTICE.txt. La URL es opcional y la fecha se completa automáticamente. Especifica la versión y el alcance en la página de publicación o en las notas adjuntas. Incluye el aviso y el archivo legalcode.zh-hans.md correspondiente sin tener que transcribir las condiciones.'],
    previous: 'Las obras de la versión anterior GMPL-1.0 conservan el aviso y los términos originales.',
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
    intro: 'Ajoutez un badge à la page du mod. Un clic ouvre le résumé de la licence correspondante, sans avoir à tenir une copie des conditions à jour.',
    selection: ['Choisir une licence', 'Sélectionnez les usages à autoriser et vérifiez le résumé et le texte juridique. Les éditions fixes ne sont pas modifiables. Pour toute autre combinaison, choisissez CUSTOM : seules les options explicitement marquées YES dans l’avis sont accordées.'],
    copy: ['Copier le badge SVG avec son lien', 'Copiez le code HTML ou Markdown directement depuis le sélecteur, selon le format accepté par votre plateforme. Il contient le badge et le lien vers le résumé.'],
    example: 'Exemple',
    release: ['Insérer le badge sur la page du mod', 'Collez le code dans la description ou le README et testez le lien dans l’aperçu. Avant le téléchargement, affichez clairement les crédits de tous les auteurs et auteurs d’origine, leurs URL, l’identifiant complet, les principales restrictions et un lien vers le texte juridique.'],
    bundle: ['Joindre l’avis et le texte juridique', 'Le badge ne remplace pas l’avis. Saisissez le nom du mod et de l’auteur pour générer GMPL-NOTICE.txt. L’URL est facultative et la date est remplie automatiquement. Précisez la version et la portée de la licence sur la page du mod ou dans les notes jointes. Joignez l’avis et le fichier legalcode.zh-hans.md correspondant, sans recopier les conditions.'],
    previous: 'Les œuvres sous la version antérieure GMPL-1.0 conservent leurs conditions et leur avis d’origine.',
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
    intro: 'Mit einem Badge auf der Mod-Seite öffnet sich per Klick die passende Kurzfassung. Du musst den Lizenztext dort nicht selbst pflegen.',
    selection: ['Lizenz wählen', 'Wähle die gewünschten Rechte und prüfe Kurzfassung und Lizenztext. Feste Varianten lassen sich nicht ändern. Für andere Kombinationen nutze CUSTOM. Nur im Lizenzhinweis ausdrücklich mit YES markierte Optionen gelten als erlaubt.'],
    copy: ['Verlinktes SVG-Badge kopieren', 'Kopiere den HTML- oder Markdown-Code direkt aus der Lizenzwahl, je nachdem, was deine Plattform unterstützt. Er enthält das Badge und den Link zur Kurzfassung.'],
    example: 'Beispiel',
    release: ['Auf der Mod-Seite einbinden', 'Füge den Code in die Beschreibung oder README ein und prüfe den Link in der Vorschau. Zeige vor dem Download alle Urheber einschließlich der ursprünglichen Autoren, ihre Veröffentlichungslinks, die vollständige Lizenzkennung, wichtige Einschränkungen und den Link zum Lizenztext deutlich an.'],
    bundle: ['Lizenzhinweis und Text beilegen', 'Das Badge ersetzt den Lizenzhinweis nicht. Gib den Namen der Mod und des Urhebers ein, um GMPL-NOTICE.txt zu erstellen. Die URL ist optional, das Datum wird automatisch eingetragen. Nenne Version und Lizenzumfang auf der Mod-Seite oder in den beiliegenden Hinweisen. Lege den Lizenzhinweis und die passende legalcode.zh-hans.md bei, ohne die Bedingungen abzuschreiben.'],
    previous: 'Für Werke unter der früheren Version GMPL-1.0 gelten der ursprüngliche Lizenztext und Hinweis weiter.',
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
    intro: 'Adicione um selo à página do mod. Um clique abre o resumo da licença correspondente, sem que você precise manter outra cópia dos termos.',
    selection: ['Escolha uma licença', 'Selecione os usos que deseja permitir e confira o resumo e o texto legal. As edições fixas não aceitam alterações. Para outras combinações, use CUSTOM. Só valem as opções marcadas explicitamente com YES no aviso.'],
    copy: ['Copie o selo SVG com link', 'Copie o código HTML ou Markdown diretamente do seletor, conforme o formato aceito pela plataforma. O código inclui o selo e o link para o resumo.'],
    example: 'Exemplo',
    release: ['Insira o selo na página do mod', 'Cole o código na descrição ou no README e teste o link na prévia. Antes do download, destaque os créditos de todos os autores e autores originais, seus endereços de publicação, o identificador completo, as principais restrições e o link para o texto legal.'],
    bundle: ['Inclua o aviso e o texto legal', 'O selo não substitui o aviso. Informe o nome do mod e o autor para gerar GMPL-NOTICE.txt. A URL é opcional e a data é preenchida automaticamente. Indique a versão e o escopo da licença na página do mod ou nas notas que acompanham os arquivos. Inclua o aviso e o arquivo legalcode.zh-hans.md correspondente, sem precisar transcrever os termos.'],
    previous: 'As obras sob a versão anterior GMPL-1.0 mantêm os termos e o aviso originais.',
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
    intro: 'Добавьте на страницу мода значок со ссылкой на краткое описание лицензии. Вам не придётся поддерживать отдельную копию всех условий.',
    selection: ['Выберите лицензию', 'Отметьте нужные разрешения и проверьте описание и текст лицензии. Готовые варианты нельзя менять. Для других сочетаний выберите CUSTOM: действуют лишь разрешения, явно отмеченные в уведомлении как YES.'],
    copy: ['Скопируйте значок SVG со ссылкой', 'Прямо на странице подбора лицензии скопируйте код HTML или Markdown в зависимости от возможностей площадки. Код содержит значок и ссылку на краткое описание.'],
    example: 'Пример',
    release: ['Вставьте код на страницу мода', 'Добавьте код в описание или README и проверьте ссылку в режиме предпросмотра. До скачивания на видном месте укажите авторов, включая авторов исходных работ, ссылки на их публикации, полный идентификатор, основные ограничения и ссылку на текст лицензии.'],
    bundle: ['Приложите уведомление и текст лицензии', 'Значок не заменяет уведомление. Введите название мода и имя автора, чтобы создать GMPL-NOTICE.txt. Ссылка необязательна, дата подставляется автоматически. Укажите версию мода и область действия лицензии на странице публикации или в сопроводительных материалах. Приложите уведомление и соответствующий файл legalcode.zh-hans.md. Переписывать условия не нужно.'],
    previous: 'Для модов под прежней версией GMPL-1.0 сохраняются исходные условия и уведомление.',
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
    intro: 'Tambahkan lencana ke halaman mod. Pemain dapat mengekliknya untuk membaca ringkasan lisensi tanpa perlu Anda memelihara salinan ketentuan di halaman tersebut.',
    selection: ['Pilih lisensi', 'Tentukan penggunaan yang diizinkan, lalu periksa ringkasan dan teks hukum. Edisi tetap tidak dapat diubah. Untuk kombinasi lain, pilih CUSTOM. Hanya opsi yang secara tegas ditandai YES dalam pernyataan yang diizinkan.'],
    copy: ['Salin lencana SVG beserta tautannya', 'Salin kode HTML atau Markdown langsung dari pemilih lisensi sesuai format yang didukung platform. Kode berisi lencana dan tautan ke ringkasan.'],
    example: 'Contoh',
    release: ['Sematkan di halaman rilis', 'Tempel kode di deskripsi mod atau README, lalu uji tautan di pratinjau. Sebelum pengunduhan, tampilkan dengan jelas nama semua kreator dan kreator asli, URL rilis masing-masing, identitas lengkap lisensi, batasan utama dan tautan ke teks hukum.'],
    bundle: ['Sertakan pernyataan dan teks hukum', 'Lencana tidak menggantikan pernyataan. Isi nama mod dan kreator untuk membuat GMPL-NOTICE.txt. URL bersifat opsional dan tanggal terisi otomatis. Cantumkan versi mod dan cakupan lisensi di halaman rilis atau catatan dalam paket. Sertakan pernyataan dan berkas legalcode.zh-hans.md yang sesuai tanpa perlu menyalin ulang ketentuan.'],
    previous: 'Karya dengan versi lama GMPL-1.0 tetap mengikuti ketentuan dan pernyataan saat dirilis.',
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
    intro: 'Aggiungi un badge alla pagina della mod. Un clic apre il riepilogo della licenza senza dover mantenere una copia separata delle condizioni.',
    selection: ['Scegli una licenza', 'Seleziona gli usi da consentire e verifica il riepilogo e il testo legale. Le edizioni fisse non si possono modificare. Per altre combinazioni scegli CUSTOM: sono concessi solo i permessi indicati espressamente con YES nell’avviso.'],
    copy: ['Copia il badge SVG con il link', 'Copia il codice HTML o Markdown direttamente dal selettore, secondo il formato supportato dalla piattaforma. Il codice include il badge e il link al riepilogo.'],
    example: 'Esempio',
    release: ['Inseriscilo nella pagina della mod', 'Incolla il codice nella descrizione o nel README e prova il link nell’anteprima. Prima del download evidenzia i crediti degli autori e di ogni autore originale, gli URL di pubblicazione, l’identificatore completo, i limiti principali e un link al testo legale.'],
    bundle: ['Allega avviso e testo legale', 'Il badge non sostituisce l’avviso. Inserisci il nome della mod e dell’autore per generare GMPL-NOTICE.txt. L’URL è facoltativo e la data viene compilata automaticamente. Indica versione e ambito della licenza nella pagina della mod o nelle note allegate. Includi l’avviso e il file legalcode.zh-hans.md corrispondente senza dover trascrivere le condizioni.'],
    previous: 'Le opere con la versione precedente GMPL-1.0 mantengono le condizioni e l’avviso originali.',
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
    <main className="wrap subpage guide">
      <h1 className="page-title">{ui.guide}</h1>
      <p className="lead">{t.intro}</p>
      <div className="guide-layout">
        <div>
          <ol className="guide-steps">
            {[t.selection, t.copy, t.release].map(([title, description], index) => (
              <li key={title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                  {index === 0 && <Link className="btn primary" to={`/${lang}/choose/`}>
                    <SlidersHorizontal size={16} aria-hidden />{ui.choose}
                  </Link>}
                  {index === 1 && <figure className="guide-example">
                    <figcaption>{t.example} · GMPL {example.code} {example.version}</figcaption>
                    <BadgeEmbed lang={lang} item={example}/>
                  </figure>}
                </div>
              </li>
            ))}
          </ol>
          <section className="guide-bundle">
            <h2>{t.bundle[0]}</h2>
            <p>{t.bundle[1]}</p>
            <Link className="btn secondary" to={`/${lang}/notice/`}>
              <FilePenLine size={16} aria-hidden />{ui.create}
            </Link>
          </section>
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
    </main>
  )
}
