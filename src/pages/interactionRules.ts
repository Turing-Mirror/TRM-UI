import type { Rule } from "./rules";
import { ITEM_SWITCH_RULE, QUEUE_LIST_RULE } from "./motionTerms";

/** 交互约定。「交互」页照这份数据渲染，下面的演示就是照这些约定做的。 */
export const INTERACTION_RULES: Rule[] = [
{
  id: "errorPlacement",
  title: {
    "zh-CN": "报错的位置与形式",
    "zh-TW": "報錯的位置與形式",
    "en-US": "Error placement and form",
    "ja-JP": "エラーの表示位置と形式",
    "ko-KR": "오류 표시 위치와 형식",
    "fr-FR": "Emplacement et forme des erreurs",
    "es-ES": "Ubicación y forma de los errores",
    "ru-RU": "Расположение и форма сообщений об ошибках",
  },
  lead: [
    {
      "zh-CN": "报错按影响范围选择呈现方式，不得把整块 ErrorNote 直接插入内容区而挤压页面布局。",
      "zh-TW": "報錯依影響範圍選擇呈現方式，不得把整塊 ErrorNote 直接插入內容區而擠壓頁面佈局。",
      "en-US": "Choose how an error is shown based on its scope. Never insert a full ErrorNote block into page content and push the layout down.",
      "ja-JP": "エラーは影響範囲に応じて表示方法を選び、ErrorNote の塊を本文へ直接差し込んでレイアウトを押し下げない。",
      "ko-KR": "오류는 영향 범위에 따라 표시 방식을 고르며, ErrorNote 블록을 페이지 본문에 직접 넣어 레이아웃을 밀어내지 않는다.",
      "fr-FR": "Choisir l’affichage d’une erreur selon sa portée. Ne jamais insérer un bloc ErrorNote entier dans le contenu au risque de repousser la mise en page.",
      "es-ES": "Elige cómo mostrar un error según su alcance. Nunca insertes un bloque ErrorNote completo en el contenido desplazando la disposición de la página.",
      "ru-RU": "Выбирайте способ показа ошибки по её области действия. Не вставляйте целый блок ErrorNote в содержимое страницы, сдвигая макет.",
    },
  ],
  list: [
    {
      "zh-CN": "右上角消息：与具体输入项无关的操作失败（例如加载社区、刷新列表、下载、网络或服务不可用、保存设置失败）使用 Notices，不改变页面布局。消息只写一句发生了什么，自动收回用 tip；需要详情、复制完整错误或求助时，使用常驻通知（notify.error），点开后在弹窗中显示完整的 ErrorNote。重复失败不得叠出多条相同通知：传入 key 时新消息在原位替换已有通知并更新文字与详情，不重播滑入动效；不传 key 时，标题与正文相同的常驻通知已显示则不再重复添加。",
      "zh-TW": "右上角訊息：與具體輸入項無關的操作失敗（例如載入社群、重新整理清單、下載、網路或服務無法使用、儲存設定失敗）使用 Notices，不改變頁面佈局。訊息只寫一句發生了什麼，自動收回用 tip；需要詳情、複製完整錯誤或求助時，使用常駐通知（notify.error），點開後在彈窗中顯示完整的 ErrorNote。重複失敗不得疊出多條相同通知：傳入 key 時新訊息在原位替換既有通知並更新文字與詳情，不重播滑入動效；不傳 key 時，標題與正文相同的常駐通知已顯示則不再重複新增。",
      "en-US": "Top-right notices: operations unrelated to a specific input (such as loading the community, refreshing a list, downloads, network or service outages, or failing to save settings) use Notices without shifting the page layout. State what happened in one sentence using tip; when details, copying the full error, or help actions are needed, use a persistent notice (notify.error) that opens the full ErrorNote in a dialog. Repeated failures must not stack identical notices: pass a key to replace the existing notice in place with updated text and details without replaying the slide-in animation; without a key, if a persistent notice with the same title and text is already shown, no duplicate is added.",
      "ja-JP": "右上の通知：特定の入力欄に関係しない操作の失敗（コミュニティの読み込み、一覧の更新、ダウンロード、ネットワークやサービスの利用不可、設定の保存失敗など）には Notices を使い、画面レイアウトを変えない。起きた事実だけを一文で示す場合は自動で閉じる tip を使い、詳細、全文コピー、サポート案内が必要な場合は常駐通知（notify.error）を使ってクリック時にダイアログで ErrorNote の全文を表示する。同じ失敗が繰り返されても同一の通知を積み重ねない。key を指定すると既存の通知をその場で差し替えて本文と詳細を更新し、スライドインを再生しない。key を省いた場合も、タイトルと本文が同じ常駐通知が既に表示されていれば重複追加しない。",
      "ko-KR": "오른쪽 위 알림: 특정 입력 항목과 무관한 작업 실패(커뮤니티 불러오기, 목록 새로고침, 다운로드, 네트워크 또는 서비스 장애, 설정 저장 실패 등)에는 페이지 레이아웃을 바꾸지 않는 Notices를 사용한다. 발생한 일만 한 문장으로 알릴 때는 자동으로 닫히는 tip을 쓰고, 상세 내용이나 전체 오류 복사, 도움말이 필요하면 상주 알림(notify.error)을 사용해 클릭 시 대화 상자에서 전체 ErrorNote를 보여 준다. 실패가 반복되어도 같은 알림이 겹쳐 쌓이지 않게 한다. key를 전달하면 기존 알림을 제자리에서 교체해 문구와 상세 내용을 갱신하며 슬라이드인 전환을 다시 재생하지 않고, key가 없어도 제목과 본문이 같은 상주 알림이 이미 표시 중이면 중복 추가하지 않는다.",
      "fr-FR": "Notifications en haut à droite : les échecs sans lien avec un champ précis (chargement de la communauté, actualisation d’une liste, téléchargement, indisponibilité du réseau ou du service, échec d’enregistrement des réglages) utilisent Notices sans modifier la mise en page. Utiliser tip pour une phrase simple ; lorsqu’il faut des détails, la copie complète de l’erreur ou une aide, utiliser une notification persistante (notify.error) qui ouvre ErrorNote dans une boîte de dialogue. Les échecs répétés ne doivent pas empiler de notifications identiques : avec une clé key, le nouveau message remplace la notification existante sur place avec le texte et les détails mis à jour sans rejouer l’animation d’entrée ; sans clé, aucun doublon n’est ajouté si une notification persistante portant le même titre et le même texte est déjà affichée.",
      "es-ES": "Notificaciones en la esquina superior derecha: los fallos ajenos a un campo concreto (cargar la comunidad, actualizar una lista, descargas, falta de red o de servicio, fallo al guardar ajustes) usan Notices sin alterar la disposición de la página. Usa tip para indicar en una sola frase qué ocurrió; cuando hagan falta detalles, copiar el error completo o pedir ayuda, usa una notificación persistente (notify.error) que abra el contenido completo de ErrorNote en un cuadro de diálogo. Los fallos repetidos no deben apilar notificaciones idénticas: al pasar key, el mensaje nuevo sustituye al existente en su lugar con el texto y los detalles actualizados sin repetir la animación de entrada; sin key, si ya se muestra una notificación persistente con el mismo título y texto, no se añade un duplicado.",
      "ru-RU": "Уведомления в правом верхнем углу: сбои операций, не связанных с конкретным полем ввода (загрузка сообщества, обновление списка, загрузка файлов, недоступность сети или службы, ошибка сохранения настроек), выводятся через Notices и не меняют макет страницы. Для одной фразы используйте автоматически скрывающийся tip; если нужны подробности, копирование полной ошибки или помощь, используйте постоянное уведомление (notify.error), открывающее полный ErrorNote в диалоге. Повторные сбои не должны накапливать одинаковые уведомления: при передаче key новое сообщение заменяет существующее на месте, обновляя текст и подробности без повторной анимации выезда; без key дубликат не добавляется, если постоянное уведомление с тем же заголовком и текстом уже показано.",
    },
    {
      "zh-CN": "弹窗：阻断当前任务、需要用户按步骤处理的错误（例如引擎或运行环境缺失、训练或转换中途失败、安装失败），直接使用 ErrorDialog 在弹窗中呈现 ErrorNote。",
      "zh-TW": "彈窗：阻斷目前任務、需要使用者依步驟處理的錯誤（例如引擎或執行環境缺失、訓練或轉換中途失敗、安裝失敗），直接使用 ErrorDialog 在彈窗中呈現 ErrorNote。",
      "en-US": "Dialog: errors that block the current task and require step-by-step action (such as a missing engine or runtime environment, a failed training or conversion run, or an installation failure) open directly in ErrorDialog.",
      "ja-JP": "ダイアログ：現在の作業を中断し、利用者が手順に沿って対処する必要があるエラー（エンジンや実行環境の不足、学習や変換の途中失敗、インストール失敗など）は、ErrorDialog で直接モーダル表示する。",
      "ko-KR": "대화 상자: 현재 작업을 중단시키고 사용자가 단계별로 처리해야 하는 오류(엔진 또는 실행 환경 누락, 학습이나 변환 도중 실패, 설치 실패 등)는 ErrorDialog로 바로 표시한다.",
      "fr-FR": "Boîte de dialogue : les erreurs qui bloquent la tâche en cours et demandent une intervention étape par étape (moteur ou environnement d’exécution manquant, échec en cours d’entraînement ou de conversion, échec d’installation) s’affichent directement dans ErrorDialog.",
      "es-ES": "Cuadro de diálogo: los errores que bloquean la tarea actual y requieren seguir pasos para resolverlos (falta del motor o del entorno de ejecución, fallo durante el entrenamiento o la conversión, fallo de instalación) se muestran directamente con ErrorDialog.",
      "ru-RU": "Диалоговое окно: ошибки, блокирующие текущую задачу и требующие пошаговых действий пользователя (отсутствие движка или среды выполнения, сбой во время обучения или преобразования, ошибка установки), показываются напрямую в ErrorDialog.",
    },
    {
      "zh-CN": "页内：只限两种情况。表单某一项填写有误时，紧贴该项显示；列表中某一行自身的状态（例如某个下载项失败），显示在该行内。",
      "zh-TW": "頁內：只限兩種情況。表單某一項填寫有誤時，緊貼該項顯示；清單中某一列自身的狀態（例如某個下載項失敗），顯示在該列內。",
      "en-US": "Inline: limited strictly to two cases. Show a form field validation error directly beside that field, and show an individual list item’s own status (such as a failed download row) inside that row.",
      "ja-JP": "ページ内：次の二種類に限る。フォームの特定項目の入力誤りはその項目のすぐ近くに表示し、一覧内の個別行の状態（特定のダウンロード項目の失敗など）はその行の中に表示する。",
      "ko-KR": "페이지 내: 두 가지 경우로 제한한다. 양식의 특정 항목 입력 오류는 해당 항목 바로 아래에 표시하고, 목록의 개별 행 상태(예: 특정 다운로드 항목 실패)는 그 행 안에 표시한다.",
      "fr-FR": "Dans la page : limité à deux cas uniquement. Une erreur de saisie dans un formulaire s’affiche au plus près du champ concerné ; l’état propre à une ligne d’une liste (par exemple l’échec d’un téléchargement) s’affiche dans cette ligne.",
      "es-ES": "En la página: limitado estrictamente a dos casos. El error de validación de un campo de formulario se muestra junto a ese campo, y el estado propio de una fila de lista (por ejemplo, un elemento de descarga fallido) se muestra dentro de esa fila.",
      "ru-RU": "На странице: допускается только в двух случаях. Ошибка заполнения поля формы выводится вплотную к этому полю, а собственное состояние отдельной строки списка (например, сбой конкретной загрузки) отображается внутри самой строки.",
    },
    {
      "zh-CN": "文案：遵守「文案」页规则，只说发生了什么和用户该怎么做，技术细节进详情和日志。能判断原因时说清原因（例如服务返回 5xx 时说明服务暂时不可用，请稍后再试），不写「软件未能识别具体原因」这类没有信息的话，删掉读者已知或复述可见行为的句子。使用正式书面语，不用表情符号，不用分割线、分隔点和破折号拼凑。",
      "zh-TW": "文案：遵守「文案」頁規則，只說發生了什麼和使用者該怎麼做，技術細節進詳情和日誌。能判斷原因時說清原因（例如服務傳回 5xx 時說明服務暫時無法使用，請稍後再試），不寫「軟體未能辨識具體原因」這類沒有資訊的話，刪掉讀者已知或複述可見行為的句子。使用正式書面語，不用表情符號，不用分隔線、分隔點和破折號拼湊。",
      "en-US": "Copy: follow the Copy page rules. State only what happened and what to do next, and put technical details in the expandable details and logs. State the cause when known (for example, on a 5xx response say the service is temporarily unavailable and ask the user to try again later); never write empty phrases such as “the app could not identify the cause”, and cut sentences that repeat what is already visible. Use formal prose without emojis, dividers, middle dots, or dashes.",
      "ja-JP": "文章：「文章」ページの規則に従い、何が起きたかと次に取るべき行動だけを述べ、技術的な詳細は詳細欄とログへ入れる。原因を判別できるときは明記し（例：5xx 応答ではサービスが一時的に利用できない旨と再試行を案内する）、「原因を特定できませんでした」のような情報のない文や、見れば分かる操作の言い換えは省く。絵文字や区切り線、中黒、ダッシュでの連結は使わず、整った書き言葉で記す。",
      "ko-KR": "문구: ‘문구’ 페이지 규칙을 따라 발생한 사실과 사용자가 해야 할 일만 적고 기술 세부 사항은 상세 영역과 로그에 넣는다. 원인을 알 수 있으면 분명히 밝히고(예: 5xx 응답이면 서비스를 일시적으로 이용할 수 없으니 잠시 후 다시 시도하라고 안내), ‘원인을 파악하지 못했습니다’ 같은 의미 없는 문장이나 화면에 보이는 동작을 되풀이하는 문장은 지운다. 이모지와 구분선, 가운뎃점, 줄표 연결 없이 격식 있는 문어체로 쓴다.",
      "fr-FR": "Texte : suivre les règles de la page Texte. Indiquer uniquement ce qui s’est passé et la marche à suivre, et placer les détails techniques dans la section de détail et les journaux. Préciser la cause lorsqu’elle est connue (par exemple, en cas de réponse 5xx, indiquer que le service est temporairement indisponible et inviter à réessayer plus tard) ; éviter les formules vides comme « impossible d’identifier la cause » et supprimer ce qui répète l’interface visible. Employer un style formel, sans émoticônes, filets, points médians ni tirets.",
      "es-ES": "Textos: sigue las reglas de la página Texto. Indica solo qué ocurrió y qué debe hacer el usuario; lleva los detalles técnicos al bloque desplegable y a los registros. Señala la causa cuando se conozca (por ejemplo, ante una respuesta 5xx indica que el servicio no está disponible temporalmente y pide reintentar más tarde); evita frases vacías como «no se pudo identificar la causa» y elimina frases que repitan lo que ya es visible. Usa prosa formal sin emojis, líneas divisoras, puntos medios ni guiones.",
      "ru-RU": "Тексты: соблюдайте правила страницы «Тексты». Сообщайте только о том, что произошло и что делать дальше, а технические сведения выносите в подробности и журнал. Если причина известна, назовите её прямо (например, при ответе 5xx укажите, что служба временно недоступна, и предложите повторить попытку позже); не пишите пустых фраз вроде «не удалось определить причину» и убирайте повторение видимых действий. Используйте официальный письменный стиль без эмодзи, разделительных линий, точек и тире.",
    },
  ],
  examples: [
    {
      pairs: {
        "zh-CN": [
          "加载社区失败时，把整块 ErrorNote 插在筛选栏和卡片之间，把下方内容往下挤。",
          "使用右上角常驻通知（notify.error）说明服务暂时不可用，点开后在弹窗中显示完整的 ErrorNote，不改变页面布局。",
        ],
        "zh-TW": [
          "載入社群失敗時，把整塊 ErrorNote 插在篩選列與卡片之間，把下方內容往下擠。",
          "使用右上角常駐通知（notify.error）說明服務暫時無法使用，點開後在彈窗中顯示完整的 ErrorNote，不改變頁面佈局。",
        ],
        "en-US": [
          "Insert a full ErrorNote block between the filter bar and cards when loading the community fails, pushing the cards down.",
          "Show a persistent top-right notice (notify.error) stating that the service is temporarily unavailable; clicking it opens the full ErrorNote in a dialog without changing the page layout.",
        ],
        "ja-JP": [
          "コミュニティの読み込みに失敗したとき、絞り込み欄とカードの間に ErrorNote の塊を差し込み、下のカードを押し下げる。",
          "右上の常駐通知（notify.error）でサービスが一時的に利用できない旨を示し、クリックするとダイアログで ErrorNote の全文を開き、ページレイアウトを変えない。",
        ],
        "ko-KR": [
          "커뮤니티 불러오기에 실패했을 때 필터 바와 카드 사이에 ErrorNote 블록을 끼워 넣어 아래 카드를 밀어낸다.",
          "오른쪽 위 상주 알림(notify.error)으로 서비스가 일시적으로 불가함을 알리고, 클릭 시 대화 상자에서 전체 ErrorNote를 열어 페이지 레이아웃을 유지한다.",
        ],
        "fr-FR": [
          "Insérer un bloc ErrorNote entier entre la barre de filtres et les cartes lors d’un échec de chargement, en repoussant les cartes vers le bas.",
          "Afficher une notification persistante en haut à droite (notify.error) indiquant que le service est temporairement indisponible ; un clic ouvre ErrorNote dans une boîte de dialogue sans modifier la mise en page.",
        ],
        "es-ES": [
          "Insertar un bloque ErrorNote completo entre la barra de filtros y las tarjetas cuando falla la carga de la comunidad, empujando las tarjetas hacia abajo.",
          "Mostrar una notificación persistente en la esquina superior derecha (notify.error) indicando que el servicio no está disponible temporalmente; al pulsarla se abre el ErrorNote completo en un diálogo sin cambiar el diseño.",
        ],
        "ru-RU": [
          "При ошибке загрузки сообщества вставлять целый блок ErrorNote между панелью фильтров и карточками, сдвигая карточки вниз.",
          "Показать постоянное уведомление в правом верхнем углу (notify.error) о временной недоступности службы; нажатие открывает полный ErrorNote в диалоге, не меняя макет страницы.",
        ],
      },
    },
    {
      pairs: {
        "zh-CN": [
          "社区资源操作未能完成。软件未能识别具体原因。",
          "社区服务暂时不可用，请稍后再试。",
        ],
        "zh-TW": [
          "社群資源操作未能完成。軟體未能辨識具體原因。",
          "社群服務暫時無法使用，請稍後再試。",
        ],
        "en-US": [
          "The community resource action could not be completed. The app could not identify the cause.",
          "The community service is temporarily unavailable. Please try again later.",
        ],
        "ja-JP": [
          "コミュニティリソースの操作を完了できませんでした。原因を特定できませんでした。",
          "コミュニティサービスは一時的に利用できません。しばらくしてからもう一度お試しください。",
        ],
        "ko-KR": [
          "커뮤니티 리소스 작업을 완료하지 못했습니다. 구체적인 원인을 파악하지 못했습니다.",
          "커뮤니티 서비스를 일시적으로 이용할 수 없습니다. 잠시 후 다시 시도하십시오.",
        ],
        "fr-FR": [
          "L’opération sur les ressources communautaires n’a pas pu aboutir. Le logiciel n’a pas pu identifier la cause précise.",
          "Le service communautaire est temporairement indisponible. Veuillez réessayer plus tard.",
        ],
        "es-ES": [
          "No se pudo completar la operación de recursos de la comunidad. La aplicación no pudo identificar el motivo concreto.",
          "El servicio de la comunidad no está disponible temporalmente. Inténtelo de nuevo más tarde.",
        ],
        "ru-RU": [
          "Не удалось выполнить операцию с ресурсами сообщества. Программа не смогла определить точную причину.",
          "Служба сообщества временно недоступна. Повторите попытку позже.",
        ],
      },
    },
  ],
},
{
  "id": "sliderNumberEntry",
  "title": {
    "zh-CN": "双击数字可直接输入，按 Enter 或移开焦点确认，按 Esc 取消。",
    "zh-TW": "按兩下數字可直接輸入，按 Enter 或移開焦點確認，按 Esc 取消。",
    "en-US": "Double-click the number to type a value. Press Enter or leave the field to apply, or Esc to cancel.",
    "ja-JP": "数値をダブルクリックして直接入力します。Enter またはフォーカスを外して確定し、Esc で取り消します。",
    "ko-KR": "숫자를 두 번 클릭하여 직접 입력합니다. Enter를 누르거나 다른 곳으로 이동하면 적용되고 Esc를 누르면 취소됩니다.",
    "fr-FR": "Double-cliquez sur le nombre pour saisir une valeur. Entrée ou quitter le champ valide la saisie ; Échap annule.",
    "es-ES": "Haz doble clic en el número para escribir un valor. Pulsa Intro o sal del campo para aplicar, o Esc para cancelar.",
    "ru-RU": "Дважды щёлкните число для ввода. Enter или выход из поля применяет значение, Esc отменяет ввод."
  },
  "examples": []
},
{
  "id": "busyDelay",
  "title": {
    "zh-CN": "忙碌反馈只在用户能够察觉的等待中出现：立即阻止重复点击并设置 aria-busy，约 300ms 后才显示旋转指示；此前保留原标签，按钮宽度始终不变。",
    "zh-TW": "忙碌回饋只在使用者能夠察覺的等待中出現：立即阻止重複點擊並設定 aria-busy，約 300ms 後才顯示旋轉指示；此前保留原標籤，按鈕寬度始終不變。",
    "en-US": "Show busy feedback only for waits a person can notice: block repeated clicks and set aria-busy immediately, then show a spinner after about 300ms. Until then keep the original label; button width never changes.",
    "ja-JP": "待機表示は利用者が待ち時間を感じる場合だけ出す。連打の防止と aria-busy は即時に設定し、約300ms後に回転表示を出す。それまでは元のラベルを保ち、ボタン幅は変えない。",
    "ko-KR": "사용자가 느낄 수 있는 대기에만 진행 표시를 보여 준다. 반복 클릭 차단과 aria-busy는 즉시 적용하고 약 300ms 후 회전 표시를 보여 준다. 그전에는 기존 문구를 유지하며 버튼 너비는 바뀌지 않는다.",
    "fr-FR": "Afficher une progression seulement pour une attente perceptible : bloquer les clics répétés et définir aria-busy immédiatement, puis afficher un indicateur après environ 300ms. Garder le libellé initial jusque-là et une largeur constante.",
    "es-ES": "Mostrar progreso solo en esperas perceptibles: bloquear clics repetidos y establecer aria-busy de inmediato; mostrar el indicador tras unos 300ms. Hasta entonces conservar el texto original y mantener siempre el ancho del botón.",
    "ru-RU": "Показывать индикатор лишь при заметном ожидании: сразу блокировать повторные нажатия и задавать aria-busy, а спиннер выводить примерно через 300мс. До этого сохранять исходную подпись; ширина кнопки не меняется."
  },
  "examples": []
},
{
  "id": "flatGroups",
  "title": {
    "zh-CN": "RowGroup 不得嵌套。一个章节包含多个分组时，连续放置 RowGroup，可共用一个普通章节标题。误嵌套时内层不再绘制卡片底色，标题作为父卡片内的小标题，并在开发环境提示。",
    "zh-TW": "RowGroup 不得巢狀使用。一個章節包含多個群組時，連續放置 RowGroup，可共用一個普通章節標題。誤用巢狀結構時內層不再繪製卡片底色，標題作為父卡片內的小標題，並在開發環境提示。",
    "en-US": "RowGroups never nest. Place several groups consecutively, optionally under one plain section heading. An accidentally nested group renders without another card surface, uses a subheading inside the parent card, and warns in development.",
    "ja-JP": "RowGroup は入れ子にしない。複数のグループは連続して配置し、必要なら共通の通常見出しを置く。誤って入れ子にした場合、内側にはカードの背景を付けず親カード内の小見出しとして表示し、開発時に警告する。",
    "ko-KR": "RowGroup은 중첩하지 않는다. 여러 그룹은 일반 섹션 제목 아래에 연속으로 배치할 수 있다. 실수로 중첩하면 내부 카드 배경을 제거하고 부모 카드 안의 소제목으로 표시하며 개발 환경에서 경고한다.",
    "fr-FR": "Ne jamais imbriquer les RowGroup. Placer les groupes à la suite, éventuellement sous un titre de section simple. Un groupe imbriqué par erreur n’ajoute pas de fond de carte ; son titre devient un sous-titre dans la carte parente et un avertissement apparaît en développement.",
    "es-ES": "Los RowGroup nunca se anidan. Colocar los grupos consecutivamente, con un título de sección sencillo si hace falta. Un grupo anidado por error no añade otra superficie; su título aparece como subtítulo de la tarjeta superior y se avisa en desarrollo.",
    "ru-RU": "Не вкладывать RowGroup друг в друга. Располагать группы последовательно, при необходимости под общим простым заголовком. Ошибочно вложенная группа не рисует вторую карточку, её название становится подзаголовком родительской карточки; в разработке выводится предупреждение."
  },
  "examples": []
},
{ id: "queueList", title: QUEUE_LIST_RULE, examples: [] },
{
  id: "labelChip",
  title: {
    "zh-CN": "状态使用 Tag（彩色文字、无填充）；用户标签、关键词和分类使用 Chip。产品不另造第三种样式。",
    "zh-TW": "狀態使用 Tag（彩色文字、無填色）；使用者標籤、關鍵字和分類使用 Chip。產品不另造第三種樣式。",
    "en-US": "Statuses use Tag (coloured text, no fill); user labels, keywords and categories use " +
      "Chip. Products do not invent a third look.",
    "ja-JP": "状態は Tag（色付き文字・塗りなし）、ユーザーのラベル・キーワード・分類は Chip を使う。製品独自の第三の外観を作らない。",
    "ko-KR": "상태에는 Tag(색상 텍스트, 채우기 없음)를, 사용자 라벨·키워드·분류에는 Chip을 쓴다. 제품에서 세 번째 모양을 만들지 않는다.",
    "fr-FR": "Les états utilisent Tag (texte coloré, sans fond) ; les libellés, mots-clés et " +
      "catégories utilisent Chip. Les produits ne créent pas un troisième style.",
    "es-ES": "Los estados usan Tag (texto de color, sin relleno); las etiquetas, palabras clave y " +
      "categorías usan Chip. Los productos no crean un tercer estilo.",
    "ru-RU": "Состояния используют Tag (цветной текст без заливки); метки, ключевые слова и категории " +
      "— Chip. Продукты не создают третий стиль.",
  },
  note: {
    "zh-CN": "Chip 的 tone 表示标签分类颜色；状态仍使用 Tag。",
    "zh-TW": "Chip 的 tone 表示標籤分類顏色；狀態仍使用 Tag。",
    "en-US": "Chip tone marks a label’s category colour; states still use Tag.",
    "ja-JP": "Chip の tone はラベルの分類色を示し、状態には引き続き Tag を使う。",
    "ko-KR": "Chip의 tone은 라벨의 분류 색상을 나타내며 상태에는 계속 Tag를 쓴다.",
    "fr-FR": "Le tone de Chip indique la couleur de catégorie ; les états utilisent toujours Tag.",
    "es-ES": "El tone de Chip indica el color de categoría; los estados siguen usando Tag.",
    "ru-RU": "Tone у Chip задаёт цвет категории метки; состояния по-прежнему используют Tag.",
  },
  examples: [],
},
{ id: "itemSwitch", title: ITEM_SWITCH_RULE, examples: [] },
{
  "id": "denseListDividers",
  "title": {
    "zh-CN": "分隔线只用于密集列表，两端内缩，不接触边缘；其他分组使用底色与留白。",
    "zh-TW": "分隔線只用於密集清單，兩端內縮，不接觸邊緣；其他群組使用底色與留白。",
    "en-US": "Dividers belong only in dense lists, inset at both ends, never edge to edge; other groups " +
      "use surface and spacing.",
    "ja-JP": "区切り線は密な一覧だけに使い、両端を内側に収める。他のグループは背景と余白で分ける。",
    "ko-KR": "구분선은 조밀한 목록에만 쓰며 양 끝을 가장자리에서 띄운다. 다른 그룹은 배경과 여백으로 나눈다.",
    "fr-FR": "Les séparateurs sont réservés aux listes denses, en retrait aux deux bouts ; ailleurs, " +
      "utiliser le fond et l’espacement.",
    "es-ES": "Los separadores solo se usan en listas densas, con margen en ambos extremos; los demás " +
      "grupos usan fondo y espacio.",
    "ru-RU": "Разделители допустимы только в плотных списках, с отступами от обоих краёв; остальные группы " +
      "разделяются фоном и отступами."
  },
  "examples": []
},
{
  id: "workbench",
  title: {
    "zh-CN": "会话、审核和工单等工作队列使用列表详情工作台；配置使用阅读宽度的设置行。",
    "zh-TW": "對話、審核和工單等工作佇列使用清單詳情工作台；設定使用閱讀寬度的設定列。",
    "en-US": "Work queues (conversations, reviews, tickets) use the list-detail workbench; " +
      "configuration uses the read column of setting rows.",
    "ja-JP": "会話・レビュー・チケットの作業キューは一覧と詳細の作業台を使い、設定は読みやすい幅の設定行に並べる。",
    "ko-KR": "대화·검토·티켓 작업 대기열은 목록과 상세 작업대를 사용하고, 설정은 읽기 너비의 설정 행을 사용한다.",
    "fr-FR": "Les files de conversations, révisions et tickets utilisent une vue liste-détail ; " +
      "la configuration utilise des lignes de paramètres à largeur de lecture.",
    "es-ES": "Las colas de conversaciones, revisiones y tickets usan la vista de lista y detalle; " +
      "la configuración usa filas de ajustes con ancho de lectura.",
    "ru-RU": "Очереди диалогов, проверок и заявок используют список с деталями; " +
      "настройки располагаются строками в колонке для чтения.",
  },
  examples: [],
},
{
  "id": "webShell",
  "title": {
    "zh-CN": "网页不绘制标题栏。",
    "zh-TW": "網頁不繪製標題列。",
    "en-US": "Web pages do not draw a title bar.",
    "ja-JP": "ウェブページにタイトルバーを描画しない。",
    "ko-KR": "웹 페이지에는 제목 표시줄을 그리지 않는다.",
    "es-ES": "Las páginas web no dibujan una barra de título.",
    "fr-FR": "Les pages web ne dessinent pas de barre de titre.",
    "ru-RU": "Веб-страницы не рисуют строку заголовка."
  },
  "examples": []
},
{
  "id": "settingSwitch",
  "title": {
    "zh-CN": "有标题的设置行使用 Switch；Toggle 用于自带标签的选项列表。",
    "zh-TW": "有標題的設定列使用 Switch；Toggle 用於自帶標籤的選項清單。",
    "en-US": "Titled settings rows use Switch; option lists with their own labels use Toggle.",
    "ja-JP": "タイトル付きの設定行には Switch、独自のラベルを持つ選択肢一覧には Toggle を使う。",
    "ko-KR": "제목이 있는 설정 행에는 Switch를, 자체 레이블이 있는 옵션 목록에는 Toggle을 쓴다.",
    "es-ES": "Las filas tituladas usan Switch; las listas de opciones con etiqueta propia usan Toggle.",
    "fr-FR": "Les lignes titrées utilisent Switch ; les options avec leur propre libellé utilisent Toggle.",
    "ru-RU": "Строки настроек с заголовком используют Switch; списки с отдельными подписями — Toggle."
  },
  "examples": []
},
{
  "id": "tableSurface",
  "title": {
    "zh-CN": "表格自带分组底色",
    "zh-TW": "表格自帶群組底色",
    "en-US": "Tables include their group surface",
    "ja-JP": "表にはグループの背景を含める",
    "ko-KR": "표에 그룹 배경을 포함한다",
    "es-ES": "Las tablas incluyen su fondo de grupo",
    "fr-FR": "Les tableaux incluent leur fond de groupe",
    "ru-RU": "Таблицы включают фон группы"
  },
  "lead": [
    {
      "zh-CN": "DataTable 内置圆角与横向滚动，不再额外包一层底色；行操作支持键盘。",
      "zh-TW": "DataTable 內建圓角與橫向捲動，不再額外包一層底色；列操作支援鍵盤。",
      "en-US": "DataTable includes rounded corners and horizontal scrolling; no extra surface wrapper is needed. Row actions support the keyboard.",
      "ja-JP": "DataTable は角丸と横スクロールを備え、背景用のラッパーは不要です。行の操作はキーボードに対応します。",
      "ko-KR": "DataTable은 모서리 둥글림과 가로 스크롤을 포함하므로 배경 래퍼가 필요 없다. 행 작업은 키보드를 지원한다.",
      "es-ES": "DataTable incluye esquinas redondeadas y desplazamiento horizontal, sin otra capa de fondo. Las acciones de fila admiten teclado.",
      "fr-FR": "DataTable inclut les coins arrondis et le défilement horizontal, sans fond supplémentaire. Les actions de ligne sont accessibles au clavier.",
      "ru-RU": "DataTable включает скругления и горизонтальную прокрутку без дополнительного фона. Действия строк доступны с клавиатуры."
    }
  ],
  "examples": []
},
{
  "id": "readWidth",
  "title": {
    "zh-CN": "表单与设置使用阅读宽度",
    "zh-TW": "表單與設定使用閱讀寬度",
    "en-US": "Forms and settings use reading width",
    "ja-JP": "フォームと設定には読みやすい幅を使う",
    "ko-KR": "양식과 설정에는 읽기 너비를 사용한다",
    "fr-FR": "Les formulaires et paramètres utilisent la largeur de lecture",
    "es-ES": "Los formularios y ajustes usan el ancho de lectura",
    "ru-RU": "Формы и настройки используют ширину для чтения"
  },
  "lead": [
    {
      "zh-CN": "表单和设置必须使用 PagePad width=\"read\"，不可使用 full；宽列表可用 wide。",
      "zh-TW": "表單和設定必須使用 PagePad width=\"read\"，不可使用 full；寬列表可用 wide。",
      "en-US": "Forms and settings must use PagePad width=\"read\", never full; wide lists can use wide.",
      "ja-JP": "フォームと設定には必ず PagePad width=\"read\" を使い、full は使わない。幅広い一覧には wide を使える。",
      "ko-KR": "양식과 설정은 반드시 PagePad width=\"read\"를 사용하며 full은 사용하지 않는다. 넓은 목록에는 wide를 사용할 수 있다.",
      "fr-FR": "Les formulaires et paramètres utilisent PagePad width=\"read\", jamais full ; les listes larges peuvent utiliser wide.",
      "es-ES": "Los formularios y ajustes usan PagePad width=\"read\", nunca full; las listas amplias pueden usar wide.",
      "ru-RU": "Формы и настройки используют PagePad width=\"read\", никогда full; широкие списки могут использовать wide."
    }
  ],
  "examples": [
    {
      "pairs": {
        "zh-CN": [
          "设置和表单铺满工作区，标题与控件相距过远。",
          "表单和设置必须使用 PagePad width=\"read\"，不可使用 full；宽列表可用 wide。"
        ],
        "zh-TW": [
          "設定和表單鋪滿工作區，標題與控制項相距過遠。",
          "表單和設定必須使用 PagePad width=\"read\"，不可使用 full；寬列表可用 wide。"
        ],
        "en-US": [
          "Settings and forms span the full workspace, separating labels from controls.",
          "Forms and settings must use PagePad width=\"read\", never full; wide lists can use wide."
        ],
        "ja-JP": [
          "設定やフォームが全幅に広がり、ラベルと操作部が離れている。",
          "フォームと設定には必ず PagePad width=\"read\" を使い、full は使わない。幅広い一覧には wide を使える。"
        ],
        "ko-KR": [
          "설정과 양식이 전체 작업 공간에 펼쳐져 제목과 컨트롤이 멀어진다.",
          "양식과 설정은 반드시 PagePad width=\"read\"를 사용하며 full은 사용하지 않는다. 넓은 목록에는 wide를 사용할 수 있다."
        ],
        "fr-FR": [
          "Les paramètres et formulaires occupent toute la largeur et éloignent les libellés des contrôles.",
          "Les formulaires et paramètres utilisent PagePad width=\"read\", jamais full ; les listes larges peuvent utiliser wide."
        ],
        "es-ES": [
          "Los ajustes y formularios ocupan todo el espacio y alejan las etiquetas de los controles.",
          "Los formularios y ajustes usan PagePad width=\"read\", nunca full; las listas amplias pueden usar wide."
        ],
        "ru-RU": [
          "Настройки и формы занимают всю ширину, отдаляя подписи от элементов управления.",
          "Формы и настройки используют PagePad width=\"read\", никогда full; широкие списки могут использовать wide."
        ]
      }
    }
  ]
},
{
  "id": "settingRows",
  "title": {
    "zh-CN": "一行只放一项设置",
    "zh-TW": "一列只放一項設定",
    "en-US": "One setting per row",
    "ja-JP": "一行に一つの設定を置く",
    "ko-KR": "한 행에 설정 하나를 배치한다",
    "fr-FR": "Un paramètre par ligne",
    "es-ES": "Un ajuste por fila",
    "ru-RU": "Одна настройка в строке"
  },
  "lead": [
    {
      "zh-CN": "RowGroup 内每个 Row 只放一项设置，左侧标题与说明，右侧控件。长控件使用 stacked，窄容器自动换行。",
      "zh-TW": "RowGroup 內每個 Row 只放一項設定，左側標題與說明，右側控制項。長控制項使用 stacked，窄容器自動換行。",
      "en-US": "Each Row in a RowGroup contains one setting: title and description left, control right. Use stacked for long controls; narrow containers wrap automatically.",
      "ja-JP": "RowGroup の各 Row に設定を一つ置き、左にタイトルと説明、右に操作部を配置する。長い操作部は stacked にし、狭いコンテナーでは自動で折り返す。",
      "ko-KR": "RowGroup의 각 Row에는 설정 하나를 놓고 왼쪽에 제목과 설명, 오른쪽에 컨트롤을 배치한다. 긴 컨트롤에는 stacked를 사용하며 좁은 컨테이너에서는 자동으로 줄을 바꾼다.",
      "fr-FR": "Chaque Row dans un RowGroup contient un paramètre : titre et description à gauche, contrôle à droite. Utiliser stacked pour les contrôles longs ; les conteneurs étroits passent automatiquement à la ligne.",
      "es-ES": "Cada Row de un RowGroup contiene un ajuste: título y descripción a la izquierda, control a la derecha. Use stacked para controles largos; los contenedores estrechos ajustan las filas automáticamente.",
      "ru-RU": "Каждый Row в RowGroup содержит одну настройку: заголовок и описание слева, управление справа. Для длинных элементов используется stacked; в узком контейнере перенос выполняется автоматически."
    }
  ],
  "examples": [
    {
      "pairs": {
        "zh-CN": [
          "多个设置挤在一行，标题、说明与控件上下散排。",
          "RowGroup 内每个 Row 只放一项设置，左侧标题与说明，右侧控件。长控件使用 stacked，窄容器自动换行。"
        ],
        "zh-TW": [
          "多個設定擠在一列，標題、說明與控制項上下散排。",
          "RowGroup 內每個 Row 只放一項設定，左側標題與說明，右側控制項。長控制項使用 stacked，窄容器自動換行。"
        ],
        "en-US": [
          "Several settings share a row, with titles, descriptions and controls scattered vertically.",
          "Each Row in a RowGroup contains one setting: title and description left, control right. Use stacked for long controls; narrow containers wrap automatically."
        ],
        "ja-JP": [
          "複数の設定を一行に詰め、タイトル、説明、操作部を上下にばらばらに置く。",
          "RowGroup の各 Row に設定を一つ置き、左にタイトルと説明、右に操作部を配置する。長い操作部は stacked にし、狭いコンテナーでは自動で折り返す。"
        ],
        "ko-KR": [
          "여러 설정을 한 행에 넣고 제목, 설명, 컨트롤을 위아래로 흩어 놓는다.",
          "RowGroup의 각 Row에는 설정 하나를 놓고 왼쪽에 제목과 설명, 오른쪽에 컨트롤을 배치한다. 긴 컨트롤에는 stacked를 사용하며 좁은 컨테이너에서는 자동으로 줄을 바꾼다."
        ],
        "fr-FR": [
          "Plusieurs paramètres partagent une ligne avec titres, descriptions et contrôles dispersés.",
          "Chaque Row dans un RowGroup contient un paramètre : titre et description à gauche, contrôle à droite. Utiliser stacked pour les contrôles longs ; les conteneurs étroits passent automatiquement à la ligne."
        ],
        "es-ES": [
          "Varios ajustes comparten una fila con títulos, descripciones y controles dispersos.",
          "Cada Row de un RowGroup contiene un ajuste: título y descripción a la izquierda, control a la derecha. Use stacked para controles largos; los contenedores estrechos ajustan las filas automáticamente."
        ],
        "ru-RU": [
          "Несколько настроек в одной строке, а заголовки, описания и элементы управления разбросаны.",
          "Каждый Row в RowGroup содержит одну настройку: заголовок и описание слева, управление справа. Для длинных элементов используется stacked; в узком контейнере перенос выполняется автоматически."
        ]
      }
    }
  ]
},
{
  "id": "singleTaskPanel",
  "title": {
    "zh-CN": "单项任务使用居中面板",
    "zh-TW": "單項任務使用置中面板",
    "en-US": "Single tasks use a centered panel",
    "ja-JP": "単一タスクには中央パネルを使う",
    "ko-KR": "단일 작업에는 가운데 패널을 사용한다",
    "fr-FR": "Une tâche unique utilise un panneau centré",
    "es-ES": "Las tareas únicas usan un panel centrado",
    "ru-RU": "Одиночные задачи используют центральную панель"
  },
  "lead": [
    {
      "zh-CN": "登录、确认密钥等单项任务使用 CenterPanel，在工作区内居中。",
      "zh-TW": "登入、確認金鑰等單項任務使用 CenterPanel，在工作區內置中。",
      "en-US": "Use CenterPanel for single tasks such as sign-in or key confirmation, centered in the workspace.",
      "ja-JP": "ログインやキー確認などの単一タスクには CenterPanel を使い、作業領域内で中央に配置する。",
      "ko-KR": "로그인이나 키 확인 같은 단일 작업에는 작업 공간 가운데 배치되는 CenterPanel을 사용한다.",
      "fr-FR": "Utiliser CenterPanel pour une connexion ou une confirmation de clé, au centre de l’espace de travail.",
      "es-ES": "Use CenterPanel para tareas únicas como acceder o confirmar una clave, centrado en el espacio de trabajo.",
      "ru-RU": "Для входа или подтверждения ключа используется CenterPanel, расположенный по центру рабочей области."
    }
  ],
  "examples": [
    {
      "pairs": {
        "zh-CN": [
          "登录或密钥输入框孤立在整页左上角。",
          "登录、确认密钥等单项任务使用 CenterPanel，在工作区内居中。"
        ],
        "zh-TW": [
          "登入或金鑰輸入框孤立在整頁左上角。",
          "登入、確認金鑰等單項任務使用 CenterPanel，在工作區內置中。"
        ],
        "en-US": [
          "A login or key input sits alone in the upper-left corner of a page.",
          "Use CenterPanel for single tasks such as sign-in or key confirmation, centered in the workspace."
        ],
        "ja-JP": [
          "ログインやキー入力欄だけをページの左上に置く。",
          "ログインやキー確認などの単一タスクには CenterPanel を使い、作業領域内で中央に配置する。"
        ],
        "ko-KR": [
          "로그인 또는 키 입력란만 페이지 왼쪽 위에 놓는다.",
          "로그인이나 키 확인 같은 단일 작업에는 작업 공간 가운데 배치되는 CenterPanel을 사용한다."
        ],
        "fr-FR": [
          "Un champ de connexion ou de clé reste seul en haut à gauche de la page.",
          "Utiliser CenterPanel pour une connexion ou une confirmation de clé, au centre de l’espace de travail."
        ],
        "es-ES": [
          "Un campo de acceso o clave queda solo en la esquina superior izquierda.",
          "Use CenterPanel para tareas únicas como acceder o confirmar una clave, centrado en el espacio de trabajo."
        ],
        "ru-RU": [
          "Поле входа или ключа одиноко расположено в левом верхнем углу страницы.",
          "Для входа или подтверждения ключа используется CenterPanel, расположенный по центру рабочей области."
        ]
      }
    }
  ]
},
  {
    id: "iconBtn",
    title: {
      "zh-CN": "图标按钮不使用底色",
      "zh-TW": "圖示按鈕不使用底色",
      "en-US": "Icon buttons have no background",
      "ja-JP": "アイコンボタンに背景色を付けない",
      "ko-KR": "아이콘 버튼에는 배경색을 쓰지 않는다",
      "fr-FR": "Les boutons à icône n'ont pas de fond",
      "es-ES": "Los botones de icono no tienen fondo",
      "ru-RU": "У кнопок-значков нет фона",
    },
    lead: [
      {
        "zh-CN": "只有图标、没有文字的小按钮（删除、详情、播放、编辑、收起等）在任何状态下都不显示底色。悬停、打开或选中时，只改变图标本身的颜色：加深，或改用对应的语义色。",
        "zh-TW": "只有圖示、沒有文字的小按鈕（刪除、詳情、播放、編輯、收起等）在任何狀態下都不顯示底色。懸停、開啟或選中時，只改變圖示本身的顏色：加深，或改用對應的語義色。",
        "en-US": "Small buttons with an icon and no text (delete, details, play, edit, collapse and so on) never show a background. On hover, or when open or selected, only the icon's colour changes: it darkens or takes the matching semantic colour.",
        "ja-JP": "文字がなくアイコンだけの小さなボタン（削除、詳細、再生、編集、折りたたみなど）には、どの状態でも背景色を付けません。ホバー時、開いているとき、選択されているときは、アイコン自体の色だけを変えます。濃くするか、対応する意味の色にします。",
        "ko-KR": "글자 없이 아이콘만 있는 작은 버튼(삭제, 상세, 재생, 편집, 접기 등)은 어떤 상태에서도 배경색을 표시하지 않는다. 호버, 열림, 선택 상태에서는 아이콘 자체의 색만 바꾼다. 더 진하게 하거나 해당하는 의미 색으로 바꾼다.",
        "fr-FR": "Les petits boutons à icône sans texte (supprimer, détails, lecture, modifier, replier, etc.) n'affichent jamais de fond. Au survol, à l'ouverture ou à la sélection, seule la couleur de l'icône change : elle fonce ou prend la couleur sémantique correspondante.",
        "es-ES": "Los botones pequeños con icono y sin texto (eliminar, detalles, reproducir, editar, contraer, etc.) nunca muestran fondo. Al pasar el puntero, al abrirse o al seleccionarse, solo cambia el color del icono: se oscurece o toma el color semántico correspondiente.",
        "ru-RU": "Маленькие кнопки только со значком, без текста (удалить, подробности, воспроизвести, изменить, свернуть и т. п.), никогда не показывают фон. При наведении, открытии или выборе меняется только цвет значка: он темнеет или принимает соответствующий смысловой цвет.",
      },
      {
        "zh-CN": "图标按钮多成排出现或紧邻内容。加上底色后会形成许多小色块，容易与其他控件混淆，并分散对内容的注意。",
        "zh-TW": "圖示按鈕多成排出現或緊鄰內容。加上底色後會形成許多小色塊，容易與其他控制元件混淆，並分散對內容的注意。",
        "en-US": "Icon buttons usually sit in rows or next to content. With a background they form many small colour blocks, which are easily mistaken for other controls and draw attention from the content.",
        "ja-JP": "アイコンボタンは並べて置かれるか、内容のすぐ横に置かれます。背景を付けると小さな色の塊が多くでき、ほかのコントロールと紛らわしく、内容への注意もそれます。",
        "ko-KR": "아이콘 버튼은 보통 나란히 놓이거나 내용 바로 옆에 있다. 배경을 넣으면 작은 색 덩어리가 많이 생겨 다른 컨트롤과 헷갈리고 내용에 대한 주의가 흩어진다.",
        "fr-FR": "Les boutons à icône sont souvent en rangée ou près du contenu. Avec un fond, ils forment de nombreux petits blocs de couleur que l'on confond avec d'autres contrôles et qui détournent l'attention du contenu.",
        "es-ES": "Los botones de icono suelen ir en fila o junto al contenido. Con fondo forman muchos bloques de color pequeños que se confunden con otros controles y distraen del contenido.",
        "ru-RU": "Кнопки-значки обычно стоят рядом или прилегают к содержимому. С фоном они образуют множество цветных пятен, которые легко спутать с другими элементами управления и которые отвлекают от содержимого.",
      },
    ],
    examples: [
      {
        pairs: {
          "zh-CN": ["悬停时出现浅灰底、圆形底或描边", "常态使用弱化色（--ink-muted），悬停时使用正文色（--ink）"],
          "zh-TW": ["懸停時出現淺灰底、圓形底或描邊", "常態使用弱化色（--ink-muted），懸停時使用正文色（--ink）"],
          "en-US": ["A light grey fill, circle or outline appears on hover", "Muted colour (--ink-muted) at rest, body text colour (--ink) on hover"],
          "ja-JP": ["ポインターを重ねると薄い灰色の背景、丸い背景、枠線が出る", "通常は控えめな色（--ink-muted）、ポインターを重ねると本文の色（--ink）"],
          "ko-KR": ["마우스를 올리면 옅은 회색 배경, 원형 배경, 테두리가 생긴다", "평소에는 흐린 색(--ink-muted), 마우스를 올리면 본문 색(--ink)"],
          "fr-FR": ["Un fond gris clair, un cercle ou un contour apparaît au survol", "Couleur atténuée (--ink-muted) au repos, couleur du texte (--ink) au survol"],
          "es-ES": ["Al pasar el puntero aparece un fondo gris claro, un círculo o un contorno", "Color atenuado (--ink-muted) en reposo y color del texto (--ink) al pasar el puntero"],
          "ru-RU": ["При наведении появляется светло-серый фон, круг или обводка", "В покое приглушённый цвет (--ink-muted), при наведении цвет текста (--ink)"],
        },
      },
      {
        pairs: {
          "zh-CN": ["打开状态以浅色底标示", "打开状态（例如详情浮层已展开）保持正文色，或使用强调色（--accent）"],
          "zh-TW": ["開啟狀態以淺色底標示", "開啟狀態（例如詳情浮層已展開）保持正文色，或使用強調色（--accent）"],
          "en-US": ["The open state is marked with a light background", "The open state (for example, a details popover is showing) keeps the body text colour or uses the accent colour (--accent)"],
          "ja-JP": ["開いている状態を薄い背景で示す", "開いている状態（詳細のポップオーバーを表示中など）は本文の色のままにするか、強調色（--accent）にする"],
          "ko-KR": ["열린 상태를 옅은 배경으로 표시한다", "열린 상태(예: 상세 팝오버가 펼쳐짐)는 본문 색을 유지하거나 강조색(--accent)을 쓴다"],
          "fr-FR": ["L'état ouvert est signalé par un fond clair", "L'état ouvert (par exemple, une fenêtre de détails affichée) garde la couleur du texte ou prend la couleur d'accent (--accent)"],
          "es-ES": ["El estado abierto se marca con un fondo claro", "El estado abierto (por ejemplo, con la ventana emergente de detalles visible) mantiene el color del texto o usa el color de acento (--accent)"],
          "ru-RU": ["Открытое состояние отмечено светлым фоном", "Открытое состояние (например, показано всплывающее окно с подробностями) сохраняет цвет текста или получает акцентный цвет (--accent)"],
        },
      },
      {
        pairs: {
          "zh-CN": ["删除类按钮带浅红色底", "删除类按钮常态使用浅红色，悬停时使用完整的红色（--danger）"],
          "zh-TW": ["刪除類按鈕帶淺紅色底", "刪除類按鈕常態使用淺紅色，懸停時使用完整的紅色（--danger）"],
          "en-US": ["Delete buttons carry a light red background", "Delete buttons use a pale red at rest and full red (--danger) on hover"],
          "ja-JP": ["削除ボタンに薄い赤の背景がある", "削除ボタンは通常は淡い赤、ポインターを重ねると本来の赤（--danger）"],
          "ko-KR": ["삭제 버튼에 옅은 빨간 배경이 있다", "삭제 버튼은 평소 옅은 빨강, 마우스를 올리면 온전한 빨강(--danger)"],
          "fr-FR": ["Les boutons de suppression ont un fond rouge clair", "Les boutons de suppression sont rouge pâle au repos et rouge plein (--danger) au survol"],
          "es-ES": ["Los botones de eliminar llevan un fondo rojo claro", "Los botones de eliminar usan un rojo pálido en reposo y rojo pleno (--danger) al pasar el puntero"],
          "ru-RU": ["У кнопок удаления светло-красный фон", "Кнопки удаления в покое бледно-красные, при наведении полностью красные (--danger)"],
        },
      },
      {
        pairs: {
          "zh-CN": ["颜色立即切换，或附加缩放、位移等动效", "颜色变化使用过渡，时长与曲线与其他控件一致"],
          "zh-TW": ["顏色立即切換，或附加縮放、位移等動效", "顏色變化使用過渡，時長與曲線與其他控制元件一致"],
          "en-US": ["The colour jumps instantly, or comes with extra scaling or movement", "The colour change uses a transition with the same duration and curve as other controls"],
          "ja-JP": ["色が瞬時に切り替わる、または拡大や移動などの余計な動きが付く", "色の変化はトランジションで行い、時間と曲線は他のコントロールと揃える"],
          "ko-KR": ["색이 순간적으로 바뀌거나 확대, 이동 같은 추가 효과가 붙는다", "색 변화에는 전환 효과를 쓰고, 시간과 곡선은 다른 컨트롤과 맞춘다"],
          "fr-FR": ["La couleur change brusquement, ou s'accompagne d'un agrandissement ou d'un déplacement", "Le changement de couleur suit une transition de même durée et même courbe que les autres contrôles"],
          "es-ES": ["El color cambia de golpe o se acompaña de escalado o desplazamiento", "El cambio de color usa una transición con la misma duración y curva que los demás controles"],
          "ru-RU": ["Цвет меняется скачком или сопровождается увеличением и смещением", "Цвет меняется плавно, с той же длительностью и кривой, что и у других элементов"],
        },
      },
      {
        pairs: {
          "zh-CN": ["自行编写带 hover:bg-* 的按钮", "使用 IconBtn 组件并填写 label，读屏与悬停提示均使用该文字"],
          "zh-TW": ["自行編寫帶 hover:bg-* 的按鈕", "使用 IconBtn 元件並填寫 label，讀屏與懸停提示均使用該文字"],
          "en-US": ["Building a custom button with hover:bg-*", "Use the IconBtn component; label is required and serves both screen readers and the tooltip"],
          "ja-JP": ["hover:bg-* 付きのボタンを自作する", "IconBtn コンポーネントを使う。label は必須で、読み上げとツールチップの両方に使われる"],
          "ko-KR": ["hover:bg-*가 붙은 버튼을 직접 만든다", "IconBtn 컴포넌트를 쓴다. label은 필수이며 화면 낭독기와 툴팁에 함께 쓰인다"],
          "fr-FR": ["Créer soi-même un bouton avec hover:bg-*", "Utiliser le composant IconBtn ; label est obligatoire et sert au lecteur d'écran comme à l'info-bulle"],
          "es-ES": ["Crear un botón propio con hover:bg-*", "Usar el componente IconBtn; label es obligatorio y sirve al lector de pantalla y a la información sobre herramientas"],
          "ru-RU": ["Собирать свою кнопку с hover:bg-*", "Использовать компонент IconBtn; label обязателен и служит и для экранного диктора, и для подсказки"],
        },
      },
      {
        pairs: {
          "zh-CN": ["同一操作同时提供并排的图标按钮与文字按钮", "同一位置的操作只保留一个入口，例如清空只放一个按钮"],
          "zh-TW": ["同一操作同時提供並排的圖示按鈕與文字按鈕", "同一位置的操作只保留一個入口，例如清空只放一個按鈕"],
          "en-US": ["The same action has both an icon button and a text button, side by side", "An action has one entry point in a given place; for example, clearing has a single button"],
          "ja-JP": ["同じ操作にアイコンボタンと文字のボタンの両方があり、並んで表示される", "一か所の操作には入口を一つだけ置く。たとえば消去のボタンは一つだけにする"],
          "ko-KR": ["같은 조작에 아이콘 버튼과 글자 버튼이 나란히 있다", "한 곳의 조작에는 진입점을 하나만 둔다. 예를 들어 지우기 버튼은 하나만 둔다"],
          "fr-FR": ["La même action dispose à la fois d'un bouton à icône et d'un bouton texte, côte à côte", "Une action n'a qu'un point d'accès à un endroit donné ; par exemple, un seul bouton pour vider"],
          "es-ES": ["La misma acción tiene un botón de icono y otro de texto, uno al lado del otro", "Una acción tiene un solo acceso en cada lugar; por ejemplo, un único botón para vaciar"],
          "ru-RU": ["Для одного действия рядом есть и кнопка-значок, и текстовая кнопка", "У действия в одном месте только один вход; например, для очистки одна кнопка"],
        },
      },
    ],
    note: {
      "zh-CN": "带文字的按钮不受此条约束，仍使用 Btn 的底色样式。",
      "zh-TW": "帶文字的按鈕不受此條約束，仍使用 Btn 的底色樣式。",
      "en-US": "Buttons with text are not covered by this rule and keep the Btn background style.",
      "ja-JP": "文字のあるボタンはこの規則の対象外で、Btn の背景スタイルのままにします。",
      "ko-KR": "글자가 있는 버튼은 이 규칙의 대상이 아니며 Btn의 배경 스타일을 그대로 쓴다.",
      "fr-FR": "Les boutons avec texte ne sont pas concernés et gardent le style de fond de Btn.",
      "es-ES": "Los botones con texto no están sujetos a esta regla y mantienen el estilo de fondo de Btn.",
      "ru-RU": "Кнопки с текстом это правило не затрагивает: они сохраняют стиль фона Btn.",
    },
  },
  {
    id: "anchor",
    title: {
      "zh-CN": "浮层紧邻触发它的按钮",
      "zh-TW": "浮層緊鄰觸發它的按鈕",
      "en-US": "A popover sits next to the button that opened it",
      "ja-JP": "ポップオーバーは開いたボタンのすぐそばに出す",
      "ko-KR": "팝오버는 연 버튼 바로 옆에 표시한다",
      "fr-FR": "Une fenêtre contextuelle s'affiche contre le bouton qui l'a ouverte",
      "es-ES": "Una ventana emergente aparece junto al botón que la abrió",
      "ru-RU": "Всплывающая панель появляется рядом с открывшей её кнопкой",
    },
    lead: [
      {
        "zh-CN": "点击按钮打开的浮层（详情、菜单、提示）以该按钮为基准定位，紧贴按钮显示。",
        "zh-TW": "點選按鈕開啟的浮層（詳情、選單、提示）以該按鈕為基準定位，緊貼按鈕顯示。",
        "en-US": "A popover opened by a button (details, menu, tooltip) is anchored to that button and appears right next to it.",
        "ja-JP": "ボタンで開くポップオーバー（詳細、メニュー、ヒント）は、そのボタンを基準に配置し、ボタンのすぐそばに表示します。",
        "ko-KR": "버튼으로 여는 팝오버(상세, 메뉴, 도움말)는 그 버튼을 기준으로 배치하며 버튼 바로 옆에 표시한다.",
        "fr-FR": "Une fenêtre contextuelle ouverte par un bouton (détails, menu, info-bulle) est ancrée à ce bouton et s'affiche juste à côté.",
        "es-ES": "Una ventana emergente abierta por un botón (detalles, menú, ayuda) se ancla a ese botón y aparece justo a su lado.",
        "ru-RU": "Всплывающая панель, открытая кнопкой (подробности, меню, подсказка), привязывается к этой кнопке и появляется вплотную к ней.",
      },
    ],
    examples: [
      {
        pairs: {
          "zh-CN": ["以按钮外占满整行的区域为基准，浮层出现在行的另一端", "以被点击的按钮为基准"],
          "zh-TW": ["以按鈕外佔滿整行的區域為基準，浮層出現在行的另一端", "以被點選的按鈕為基準"],
          "en-US": ["The anchor is a full-width container around the button, so the popover drifts to the far end of the row", "The anchor is the button that was clicked"],
          "ja-JP": ["基準がボタンの外側にある行いっぱいの要素で、ポップオーバーが行の反対端に出る", "基準はクリックされたボタンそのもの"],
          "ko-KR": ["기준점이 버튼 바깥의 한 줄 전체 컨테이너라서 팝오버가 줄의 반대쪽 끝에 뜬다", "기준점은 클릭한 바로 그 버튼이다"],
          "fr-FR": ["L'ancre est un conteneur pleine largeur autour du bouton ; la fenêtre part à l'autre bout de la ligne", "L'ancre est le bouton cliqué"],
          "es-ES": ["El ancla es un contenedor de ancho completo alrededor del botón y la ventana aparece en el otro extremo de la fila", "El ancla es el botón pulsado"],
          "ru-RU": ["Якорем служит контейнер во всю ширину вокруг кнопки, и окно уезжает в другой конец строки", "Якорь — нажатая кнопка"],
        },
      },
      {
        pairs: {
          "zh-CN": ["浮层被窗口边缘截断或超出窗口", "空间不足时翻转到另一侧，并保持在窗口内"],
          "zh-TW": ["浮層被視窗邊緣截斷或超出視窗", "空間不足時翻轉到另一側，並保持在視窗內"],
          "en-US": ["The popover is cut off by the window edge or runs outside the window", "When there is not enough room it flips to the other side and stays inside the window"],
          "ja-JP": ["ポップオーバーがウィンドウの端で切れる、またはウィンドウの外にはみ出す", "場所が足りないときは反対側に出し、ウィンドウ内に収める"],
          "ko-KR": ["팝오버가 창 가장자리에서 잘리거나 창 밖으로 나간다", "공간이 모자라면 반대쪽으로 넘기고 창 안에 들어오게 한다"],
          "fr-FR": ["La fenêtre est coupée par le bord de la fenêtre ou en sort", "Faute de place, elle passe de l'autre côté et reste dans la fenêtre"],
          "es-ES": ["La ventana emergente queda cortada por el borde de la ventana o se sale de ella", "Si no hay espacio, pasa al otro lado y se mantiene dentro de la ventana"],
          "ru-RU": ["Окно обрезается краем окна приложения или выходит за него", "Если места не хватает, окно переходит на другую сторону и остаётся в пределах окна"],
        },
      },
    ],
  },
  {
    id: "hoverStyle",
    title: {
      "zh-CN": "文字按钮的两种悬停样式",
      "zh-TW": "文字按鈕的兩種懸停樣式",
      "en-US": "Two hover styles for text buttons",
      "ja-JP": "文字ボタンの二つのホバースタイル",
      "ko-KR": "글자 버튼의 두 가지 호버 스타일",
      "fr-FR": "Deux styles de survol pour les boutons texte",
      "es-ES": "Dos estilos de puntero para los botones de texto",
      "ru-RU": "Два стиля наведения для текстовых кнопок",
    },
    lead: [
      {
        "zh-CN": "评论中的赞与回复、展开回复、筛选与页码等文字按钮，提供两种样式：浅色底（soft）与仅变色（plain）。仅变色与图标按钮的规则相同，任何状态都不显示底色，选中项使用强调色。每个产品只选用一种，在最外层通过 HoverStyleProvider 统一设定。",
        "zh-TW": "評論中的贊與回覆、展開回復、篩選與頁碼等文字按鈕，提供兩種樣式：淺色底（soft）與僅變色（plain）。僅變色與圖示按鈕的規則相同，任何狀態都不顯示底色，選中項使用強調色。每個產品只選用一種，在最外層透過 HoverStyleProvider 統一設定。",
        "en-US": "Light text buttons such as like and reply in comments, show replies, filters and page numbers come in two styles: light fill (soft) and colour only (plain). Colour only follows the icon button rule: no background in any state, with the accent colour for the selected item. Each product picks one style and sets it once with HoverStyleProvider at the root.",
        "ja-JP": "コメントのいいねと返信、返信の展開、絞り込み、ページ番号などの文字ボタンには、薄い背景（soft）と色のみ（plain）の二つのスタイルがあります。色のみはアイコンボタンと同じ規則で、どの状態でも背景を付けず、選択中の項目は強調色にします。製品ごとに一つを選び、最上位で HoverStyleProvider を使って設定します。",
        "ko-KR": "댓글의 좋아요와 답글, 답글 펼치기, 필터, 페이지 번호 같은 글자 버튼에는 옅은 배경(soft)과 색만 변경(plain) 두 가지 스타일이 있다. 색만 변경은 아이콘 버튼과 같은 규칙으로, 어떤 상태에서도 배경을 쓰지 않고 선택 항목은 강조색으로 표시한다. 제품마다 하나를 골라 최상위에서 HoverStyleProvider로 설정한다.",
        "fr-FR": "Les boutons texte légers, comme J'aime et Répondre dans les commentaires, Afficher les réponses, les filtres et les numéros de page, ont deux styles : fond clair (soft) et couleur seule (plain). La couleur seule suit la règle des boutons à icône : aucun fond, quel que soit l'état, et la couleur d'accent pour l'élément choisi. Chaque produit choisit un style et le définit une fois avec HoverStyleProvider à la racine.",
        "es-ES": "Los botones de texto ligeros, como Me gusta y Responder en los comentarios, Ver respuestas, los filtros y los números de página, tienen dos estilos: fondo claro (soft) y solo color (plain). Solo color sigue la regla de los botones de icono: sin fondo en ningún estado y con el color de acento para el elemento elegido. Cada producto elige un estilo y lo define una vez con HoverStyleProvider en la raíz.",
        "ru-RU": "Лёгкие текстовые кнопки, например «Нравится» и «Ответить» в комментариях, показ ответов, фильтры и номера страниц, бывают двух стилей: светлый фон (soft) и только цвет (plain). Только цвет следует правилу кнопок-значков: фона нет ни в каком состоянии, выбранный элемент выделяется акцентным цветом. Продукт выбирает один стиль и задаёт его один раз через HoverStyleProvider на верхнем уровне.",
      },
    ],
    examples: [],
  },
  {
    id: "fadeOverflow",
    title: {
      "zh-CN": "放不下的单行文字末端渐隐，悬停显示全文",
      "zh-TW": "放不下的單行文字末端漸隱，懸停顯示全文",
      "en-US": "Single-line text that does not fit fades out at the end and shows in full on hover",
      "ja-JP": "収まらない一行の文字は末尾をフェードし、ホバーで全文を表示する",
      "ko-KR": "다 들어가지 않는 한 줄 글자는 끝을 흐리게 하고 호버하면 전체를 보여 준다",
      "fr-FR": "Un texte sur une ligne trop long s’estompe à la fin et s’affiche en entier au survol",
      "es-ES": "El texto de una línea que no cabe se desvanece al final y se muestra completo al pasar el puntero",
      "ru-RU": "Не помещающийся однострочный текст растворяется в конце и полностью показывается при наведении",
    },
    lead: [
      {
        "zh-CN": "换一种语言，同一位置的文字长度可能成倍增加。文字不得挤压相邻控件，也不使用省略号：保留能放下的字，末端渐隐，鼠标悬停时显示全文。在应用根部挂载一次 FadeOverflow，它会处理所有带 truncate 或 data-fade 的元素，仅在内容确实超出宽度时生效。",
        "zh-TW": "換一種語言，同一位置的文字長度可能成倍增加。文字不得擠壓相鄰控制項，也不使用省略號：保留能放下的字，末端漸隱，滑鼠懸停時顯示全文。在應用程式根部掛載一次 FadeOverflow，它會處理所有帶 truncate 或 data-fade 的元素，僅在內容確實超出寬度時生效。",
        "en-US": "In another language the same text can be twice as long. Text must not push neighbouring controls aside, and no ellipsis is used: the characters that fit stay visible, the end fades out, and hovering shows the full text. Mount FadeOverflow once at the root; it handles every element with truncate or data-fade and applies only when the content actually overflows.",
        "ja-JP": "言語が変わると、同じ位置の文字が倍の長さになることがある。文字で隣の操作部品を押し出さず、省略記号も使わない。収まる文字は残して末尾をフェードし、ホバーすると全文を表示する。アプリの最上位に FadeOverflow を一度だけ配置すると、truncate または data-fade を持つ要素すべてを扱い、内容が実際にはみ出したときだけ適用される。",
        "ko-KR": "언어가 바뀌면 같은 자리의 글자가 두 배로 길어질 수 있다. 글자가 옆 컨트롤을 밀어내지 않게 하고 말줄임표도 쓰지 않는다. 들어가는 글자는 그대로 두고 끝을 흐리게 하며, 호버하면 전체 글자를 보여 준다. 앱 최상위에 FadeOverflow를 한 번 두면 truncate 또는 data-fade가 있는 모든 요소를 처리하고, 내용이 실제로 넘칠 때만 적용된다.",
        "fr-FR": "Dans une autre langue, le même texte peut doubler de longueur. Le texte ne doit pas repousser les commandes voisines et aucun point de suspension n’est utilisé : les caractères qui tiennent restent visibles, la fin s’estompe et le survol affiche le texte complet. FadeOverflow, monté une fois à la racine, traite chaque élément portant truncate ou data-fade et ne s’applique que si le contenu déborde réellement.",
        "es-ES": "En otro idioma, el mismo texto puede duplicar su longitud. El texto no debe desplazar los controles vecinos y no se usan puntos suspensivos: los caracteres que caben siguen visibles, el final se desvanece y al pasar el puntero se muestra el texto completo. FadeOverflow se monta una vez en la raíz; trata todos los elementos con truncate o data-fade y solo actúa cuando el contenido realmente desborda.",
        "ru-RU": "На другом языке тот же текст может стать вдвое длиннее. Текст не должен сдвигать соседние элементы управления, многоточие не используется: помещающиеся символы остаются видимыми, конец растворяется, а при наведении показывается полный текст. FadeOverflow подключается один раз в корне приложения, обрабатывает все элементы с truncate или data-fade и срабатывает только при реальном переполнении.",
      },
    ],
    examples: [],
  },
  {
    id: "keepPanel",
    title: {
      "zh-CN": "切换内容时保留底板",
      "zh-TW": "切換內容時保留底板",
      "en-US": "Keep the panel when content changes",
      "ja-JP": "内容を切り替えても下地を残す",
      "ko-KR": "내용을 바꿔도 바탕을 유지한다",
      "fr-FR": "Garder le panneau quand le contenu change",
      "es-ES": "Mantener el panel al cambiar el contenido",
      "ru-RU": "Сохранять панель при смене содержимого",
    },
    lead: [
      {
        "zh-CN": "切换筛选、排序、分页或分栏时，内容底板保持不变，仅平滑调整高度。同一列表中，保留的条目移至新位置，移除的条目原地收起，新增的条目展开显示。切换为另一类内容时，新旧内容沿同一方向推移。底板不得先移除再重新出现。",
        "zh-TW": "切換篩選、排序、分頁或分欄時，內容底板保持不變，僅平滑調整高度。同一列表中，保留的條目移至新位置，移除的條目原地收起，新增的條目展開顯示。切換為另一類內容時，新舊內容沿同一方向推移。底板不得先移除再重新出現。",
        "en-US": "When the filter, sort order, page or tab changes, the content panel stays and only its height changes smoothly. Within the same list, remaining items move to their new positions, removed items collapse in place and new items expand. When switching to different content, old and new content push in the same direction. The panel must not be removed and shown again.",
        "ja-JP": "絞り込み、並べ替え、ページ、タブを切り替えるとき、内容の下地はそのまま残し、高さだけを滑らかに変えます。同じ一覧では、残る項目は新しい位置へ移り、外れた項目はその場で縮み、新しい項目は広がって現れます。別の内容に切り替えるときは、新旧の内容を同じ方向へ押し出します。下地を取り除いてから再表示してはいけません。",
        "ko-KR": "필터, 정렬, 페이지, 탭을 바꿀 때 내용의 바탕은 그대로 두고 높이만 부드럽게 바꾼다. 같은 목록에서는 남는 항목이 새 위치로 옮겨지고, 빠지는 항목은 제자리에서 접히며, 새 항목은 펼쳐진다. 다른 내용으로 바꿀 때는 이전 내용과 새 내용을 같은 방향으로 민다. 바탕을 없앴다가 다시 표시해서는 안 된다.",
        "fr-FR": "Quand le filtre, le tri, la page ou l'onglet change, le panneau reste en place et seule sa hauteur change en douceur. Dans une même liste, les éléments conservés rejoignent leur nouvelle place, les éléments retirés se replient sur place et les nouveaux se déploient. Pour un autre contenu, l'ancien et le nouveau glissent dans le même sens. Le panneau ne doit pas être retiré puis réaffiché.",
        "es-ES": "Al cambiar el filtro, el orden, la página o la pestaña, el panel se mantiene y solo cambia su altura con suavidad. En una misma lista, los elementos que quedan pasan a su nueva posición, los que se quitan se contraen en su sitio y los nuevos se expanden. Al cambiar a otro contenido, el anterior y el nuevo se desplazan en la misma dirección. El panel no debe quitarse y volver a mostrarse.",
        "ru-RU": "При смене фильтра, сортировки, страницы или вкладки панель остаётся на месте и плавно меняет только высоту. В одном списке оставшиеся элементы перемещаются на новые места, удалённые сворачиваются на месте, новые разворачиваются. При переходе к другому содержимому старое и новое сдвигаются в одну сторону. Панель нельзя убирать и показывать заново.",
      },
    ],
    examples: [],
  },
  {
    id: "paired",
    title: {
      "zh-CN": "出现与收起均有过渡",
      "zh-TW": "出現與收起均有過渡",
      "en-US": "Both appearing and closing are animated",
      "ja-JP": "表示と閉じる動きの両方に遷移を付ける",
      "ko-KR": "나타날 때와 닫힐 때 모두 전환을 쓴다",
      "fr-FR": "L'apparition comme la fermeture sont animées",
      "es-ES": "Tanto la aparición como el cierre tienen transición",
      "ru-RU": "И появление, и закрытие анимируются",
    },
    lead: [
      {
        "zh-CN": "提示、下拉、菜单、弹窗与展开段落，出现与收起都使用过渡，过渡结束后再移除元素。收起的时长可略短于出现，但不能为零。",
        "zh-TW": "提示、下拉、選單、彈窗與展開段落，出現與收起都使用過渡，過渡結束後再移除元素。收起的時長可略短於出現，但不能為零。",
        "en-US": "Tooltips, dropdowns, menus, dialogs and expanded sections use a transition both when they appear and when they close, and are removed only after the transition ends. Closing may be slightly shorter than appearing, but never zero.",
        "ja-JP": "ヒント、ドロップダウン、メニュー、ダイアログ、展開した段落は、表示するときも閉じるときも遷移を使い、遷移が終わってから要素を取り除きます。閉じる時間は表示より少し短くてもかまいませんが、ゼロにはしません。",
        "ko-KR": "도움말, 드롭다운, 메뉴, 대화 상자, 펼친 단락은 나타날 때와 닫힐 때 모두 전환을 쓰고, 전환이 끝난 뒤 요소를 없앤다. 닫히는 시간은 나타나는 시간보다 조금 짧아도 되지만 0이어서는 안 된다.",
        "fr-FR": "Les info-bulles, listes déroulantes, menus, boîtes de dialogue et sections développées utilisent une transition à l'apparition comme à la fermeture, et ne sont retirés qu'à la fin de celle-ci. La fermeture peut être un peu plus courte, mais jamais nulle.",
        "es-ES": "Las ayudas, listas desplegables, menús, cuadros de diálogo y secciones ampliadas usan una transición al aparecer y al cerrarse, y solo se quitan cuando termina. El cierre puede ser algo más corto que la aparición, pero nunca nulo.",
        "ru-RU": "Подсказки, раскрывающиеся списки, меню, диалоги и развёрнутые разделы анимируются и при появлении, и при закрытии, а удаляются только после окончания перехода. Закрытие может быть немного короче появления, но не нулевым.",
      },
    ],
    examples: [],
  },
  {
    id: "arrow",
    title: {
      "zh-CN": "可展开控件的箭头随状态翻转",
      "zh-TW": "可展開控制元件的箭頭隨狀態翻轉",
      "en-US": "The arrow of an expandable control turns with its state",
      "ja-JP": "展開できるコントロールの矢印は状態に合わせて向きを変える",
      "ko-KR": "펼칠 수 있는 컨트롤의 화살표는 상태에 따라 방향을 바꾼다",
      "fr-FR": "La flèche d'un contrôle dépliable pivote selon son état",
      "es-ES": "La flecha de un control desplegable gira según su estado",
      "ru-RU": "Стрелка раскрывающегося элемента поворачивается вместе с его состоянием",
    },
    lead: [
      {
        "zh-CN": "带向下箭头的控件（下拉选择、菜单按钮、展开回复、折叠面板）展开时箭头转为朝上，收起时转回，转动使用过渡。MenuBtn 与 Dropdown 已内置此行为。",
        "zh-TW": "帶向下箭頭的控制元件（下拉選擇、選單按鈕、展開回復、摺疊面板）展開時箭頭轉為朝上，收起時轉回，轉動使用過渡。MenuBtn 與 Dropdown 已內建此行為。",
        "en-US": "Controls with a down arrow (dropdowns, menu buttons, show replies, collapsible panels) turn the arrow upwards when expanded and back when collapsed, with a transition. MenuBtn and Dropdown already do this.",
        "ja-JP": "下向きの矢印があるコントロール（ドロップダウン、メニューボタン、返信の展開、折りたたみパネル）は、展開すると矢印が上を向き、閉じると元に戻ります。回転には遷移を使います。MenuBtn と Dropdown にはこの動作が組み込まれています。",
        "ko-KR": "아래 화살표가 있는 컨트롤(드롭다운, 메뉴 버튼, 답글 펼치기, 접기 패널)은 펼치면 화살표가 위를 향하고 접으면 되돌아가며, 회전에는 전환을 쓴다. MenuBtn과 Dropdown에는 이 동작이 이미 들어 있다.",
        "fr-FR": "Les contrôles à flèche vers le bas (listes déroulantes, boutons de menu, affichage des réponses, panneaux repliables) tournent la flèche vers le haut à l'ouverture et la ramènent à la fermeture, avec une transition. MenuBtn et Dropdown le font déjà.",
        "es-ES": "Los controles con flecha hacia abajo (listas desplegables, botones de menú, ver respuestas, paneles plegables) giran la flecha hacia arriba al desplegarse y la devuelven al plegarse, con transición. MenuBtn y Dropdown ya lo hacen.",
        "ru-RU": "Элементы со стрелкой вниз (раскрывающиеся списки, кнопки меню, показ ответов, сворачиваемые панели) при раскрытии поворачивают стрелку вверх, а при сворачивании возвращают её, с переходом. В MenuBtn и Dropdown это уже встроено.",
      },
    ],
    examples: [],
  },
  {
    id: "paging",
    title: {
      "zh-CN": "条目较多时分页",
      "zh-TW": "條目較多時分頁",
      "en-US": "Paginate long lists",
      "ja-JP": "項目が多い場合はページに分ける",
      "ko-KR": "항목이 많으면 페이지로 나눈다",
      "fr-FR": "Paginer les longues listes",
      "es-ES": "Paginar las listas largas",
      "ru-RU": "Разбивать длинные списки на страницы",
    },
    lead: [
      {
        "zh-CN": "条目较多的列表（模型、素材、评论、记录）使用页码分页，页码位于内容下方。翻页时内容沿翻页方向推移，页码移至新位置，新增页码淡入，移除页码淡出。设置与功能面板不分页。",
        "zh-TW": "條目較多的列表（模型、素材、評論、記錄）使用頁碼分頁，頁碼位於內容下方。翻頁時內容沿翻頁方向推移，頁碼移至新位置，新增頁碼淡入，移除頁碼淡出。設定與功能面板不分頁。",
        "en-US": "Lists with many entries (models, assets, comments, records) are paginated with page numbers below the content. On a page change, the content pushes in the paging direction, the page numbers move to their new positions, new numbers fade in and removed numbers fade out. Settings and feature panels are not paginated.",
        "ja-JP": "項目の多い一覧（モデル、素材、コメント、記録）はページ番号で分け、ページ番号は内容の下に置きます。ページを切り替えると、内容はめくる方向へ押し出され、ページ番号は新しい位置へ移り、新しい番号はフェードインし、消える番号はフェードアウトします。設定や機能パネルはページに分けません。",
        "ko-KR": "항목이 많은 목록(모델, 소재, 댓글, 기록)은 페이지 번호로 나누고, 페이지 번호는 내용 아래에 둔다. 페이지를 넘기면 내용이 넘기는 방향으로 밀리고, 페이지 번호는 새 위치로 옮겨지며, 새 번호는 나타나고 빠지는 번호는 사라진다. 설정과 기능 패널은 페이지로 나누지 않는다.",
        "fr-FR": "Les listes longues (modèles, ressources, commentaires, historiques) sont paginées, avec les numéros de page sous le contenu. Au changement de page, le contenu glisse dans le sens de la pagination, les numéros rejoignent leur nouvelle place, les nouveaux apparaissent en fondu et les anciens disparaissent en fondu. Les réglages et panneaux de fonctions ne sont pas paginés.",
        "es-ES": "Las listas con muchas entradas (modelos, recursos, comentarios, registros) se paginan, con los números de página debajo del contenido. Al cambiar de página, el contenido se desplaza en la dirección del cambio, los números pasan a su nueva posición, los nuevos aparecen con un fundido y los que se van desaparecen con otro. Los ajustes y paneles de funciones no se paginan.",
        "ru-RU": "Длинные списки (модели, материалы, комментарии, записи) разбиваются на страницы, номера страниц стоят под содержимым. При смене страницы содержимое сдвигается в сторону перехода, номера перемещаются на новые места, новые номера проявляются, а лишние гаснут. Настройки и панели функций на страницы не делятся.",
      },
    ],
    examples: [],
  },
];
