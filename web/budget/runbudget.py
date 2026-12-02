import sys;sys.path.insert(0,'/home/claude')
from mkbudget import build
P='/home/claude/rokyta/web/pages/'
L=lambda proj,model:[('Úvod','../index.html',0),('Projekt',proj,1),('3D model',model,0)]
build('/home/claude/budget/Rokyta_Apartmany_rozpocet.xlsx',P+'apartmany/rozpocet.html','Apartmány Rokyta – rozpočet','#A5642A',L('projekt.html','index.html'),'Rokyta_Apartmany_rozpocet.xlsx')
build(P+'dss/DomSeniorov_rozpocet.xlsx',P+'dss/rozpocet.html','Dom seniorov – rozpočet','#386A8E',L('index.html','model.html'),'DomSeniorov_rozpocet.xlsx')
build(P+'medirok/MediRok_rozpocet.xlsx',P+'medirok/rozpocet.html','Medicentrum MediRok – rozpočet','#1D7771',L('index.html','model.html'),'MediRok_rozpocet.xlsx')
