from pathlib import Path
import sys,json,hashlib
R=Path(__file__).parent
PREV=R
BR=R
O=R;E=R/'evidence'
O.mkdir(parents=True,exist_ok=True);E.mkdir(exist_ok=True)
from bidi.algorithm import get_display
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfdoc import PDFString
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
import pypdfium2 as pdfium
from pypdf import PdfReader
for name in ['Heebo','HeeboMedium']:
 f=TTFont(name,str(PREV/'fonts'/f'{name}.ttf'))
 if name=='HeeboMedium': f.face.name=b'Heebo-Medium'
 pdfmetrics.registerFont(f)
CREAM='#FAF8F2';BLUE='#214669';GOLD='#D4A017';MUTED='#526172';DG='#7F600D'
P=O/'ALNA-One-Pager-HE.pdf'
c=canvas.Canvas(str(P),pagesize=(595.276,841.89));c.setTitle('ALNA | תמונה ארגונית, החלטות ולמידה');c.setAuthor('ALNA Systems');c.setCreator('ALNA Systems');c._doc.Catalog.Lang=PDFString('he-IL')
boxes=[];copy=[]
def rect(x,y,w,h,color,r=0):
 c.setFillColor(HexColor(color));c.roundRect(x,y,w,h,r,fill=1,stroke=0)
def text(s,y,size=12,font='Heebo',color=BLUE,right=551,width=507):
 vis=get_display(s,base_dir='R');w=pdfmetrics.stringWidth(vis,font,size)
 assert w<=width+1,(s,w,width)
 assert 25<y<825
 c.setFont(font,size);c.setFillColor(HexColor(color));c._code.append('/Span << /ActualText <FEFF'+s.encode('utf-16-be').hex().upper()+'> >> BDC');c.drawRightString(right,y,vis);c._code.append('EMC')
 boxes.append({'text':s,'x':round(right-w,2),'y':y,'width':round(w,2),'size':size});copy.append(s)
def para(s,y,size=11.5,leading=18,width=507,**kw):
 lines=[];line=''
 for word in s.split():
  candidate=(line+' '+word).strip()
  if pdfmetrics.stringWidth(get_display(candidate,base_dir='R'),kw.get('font','Heebo'),size)>width:lines.append(line);line=word
  else:line=candidate
 if line:lines.append(line)
 for i,v in enumerate(lines):text(v,y-i*leading,size,width=width,**kw)
 return y-len(lines)*leading
rect(0,0,596,842,CREAM)
c.drawImage(ImageReader(str(R/'assets/logo-wordmark.png')),421,779,width=130,height=39,mask='auto',preserveAspectRatio=True)
text('להבין. לשנות. ללמוד.',795,11,right=210,width=166)
text('לעמותות ולארגונים חברתיים',774,10,color=MUTED,right=210,width=166)
text('מכיבוי שריפות לדרך ברורה.',738,28,'HeeboMedium')
text('הצוותים מתאמצים. הדחוף עדיין מנהל את היום.',697,14,'HeeboMedium')
text('בתוך העומס מתקבלות החלטות בכל יום. אבל איפה נכון להשקיע את המאמץ?',675,11.5)
text('ואיך יודעים אם השינויים שכבר ניסיתם עזרו?',657,11.5)
para('ALNA משלבת טכנולוגיה וידע מקצועי מעולמות הטיפול והרווחה, ומחברת נתונים וניסיון מהשטח כדי להבין מה משפיע על העבודה בעמותות ובארגונים חברתיים ומה כדאי לשפר.',630,11.5,18)
rect(44,531,507,51,'#FFFFFF',9)
for right,label,sub in [(534,'רשימות המתנה','שלא מתקצרות'),(365,'עומס ותיאום','כשהדחוף מנהל את היום'),(196,'רצף הטיפול','כשהמידע והאחריות לא עוברים')]:
 text(label,561,12,'HeeboMedium',right=right,width=152)
 text(sub,542,9.6,color=MUTED,right=right,width=152)
rect(44,354,507,158,BLUE,12)
text('בסיום האבחון',490,11,'HeeboMedium',color='#FFFFFF',right=531,width=467)
para('מיפוי של המצב והתהליך, ממצאים והמלצות מנומקות ותוכנית פעולה עם סדרי עדיפויות, אחריות ומדדים. הארגון בוחר במה להתמקד, בליווי מקצועי.',469,12,19,color='#FFFFFF',right=531,width=467)
text('זה לא נגמר בדוח.',419,12,'HeeboMedium',color='#FFFFFF',right=531,width=467)
text('בהמשך, לבחירתכם: מנוי מערכת וליווי מקצועי',397,11,'HeeboMedium',color='#FFFFFF',right=531,width=467)
para('מקדמים את הפעולה שנבחרה, בוחנים מה השתנה בעקבות היישום ומשתמשים במה שנלמד כדי להחליט מה לשמר ומה להתאים בהמשך.',378,11,17,color='#FFFFFF',right=531,width=467)
text('איך מתחילים',338,11,'HeeboMedium',color=DG)
text('מתחילים בסוגיה אחת שחשוב לכם לקדם.',316,15,'HeeboMedium')
para('בוחרים יחד את המיקוד ואת המידע שנדרש. הארגון מביא מסמכים קיימים, ידע מהשטח ואשת קשר לתיאום, ובוחן איתנו את הממצאים וצעדי הפעולה.',294,11.5,18)
para('האבחון נמשך עד 10 ימי עסקים לאחר קבלת המידע שסוכם ובהתאם להיקף. שאלון קצר נשלח למשתתפים שנבחר יחד.',250,10.5,16,color=MUTED)
rect(44,91,507,123,'#FFFFFF',10)
c.drawImage(ImageReader(str(R/'assets/founder.jpg')),475,141,width=62,height=56,preserveAspectRatio=True,mask='auto')
text('שני שמשיאן | מייסדת ALNA',193,12,'HeeboMedium',right=454,width=389)
para('אני שני שמשיאן, עובדת סוציאלית ומטפלת. בעבודה במערכות טיפול ורווחה ראיתי איך צוותים, מנהלי ביניים והנהלה רואים חלקים שונים של אותה מציאות. ידע רב נשאר מפוזר, וקשה להפוך אותו להבנה משותפת ולפעולה. הקמתי את ALNA כדי לחבר את התמונה ולעזור לארגון ללמוד מהניסיון, כך שההחלטה הבאה לא תתחיל שוב מאפס.',173,10.5,16,right=454,width=389)

rect(335,44,216,34,GOLD,17)
text('קביעת שיחת היכרות',55,12,'HeeboMedium',right=526,width=167)
c.linkURL('https://calendly.com/alna-insights',(335,44,551,78),relative=0)
c.setFillColor(HexColor(BLUE));c.setFont('Heebo',10);c.drawString(44,64,'alnasystems.com');c.drawString(44,46,'alna.insights@gmail.com')
c.linkURL('https://alnasystems.com/',(44,60,160,75),relative=0);c.linkURL('mailto:alna.insights@gmail.com',(44,42,199,57),relative=0)
c.showPage();c.save()
doc=pdfium.PdfDocument(str(P));doc[0].render(scale=2).to_pil().save(O/'preview.png')
reader=PdfReader(P);assert len(reader.pages)==1 and len(reader.pages[0]['/Annots'])==3
(O/'copy-he.txt').write_text('\n'.join(copy),encoding='utf-8')
(E/'onepager-qa.json').write_text(json.dumps({'pages':1,'fonts':['Heebo 400','Heebo 500'],'links':3,'wordCount':len(' '.join(copy).split()),'boxes':boxes,'sha256':hashlib.sha256(P.read_bytes()).hexdigest(),'status':'review only; not sent'},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'pdf':str(P),'pages':1,'words':len(' '.join(copy).split())},ensure_ascii=False))
