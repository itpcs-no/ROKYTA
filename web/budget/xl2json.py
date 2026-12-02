import openpyxl,json,sys,datetime
def export(path):
    wf=openpyxl.load_workbook(path); wv=openpyxl.load_workbook(path,data_only=True)
    M={'sheets':{},'order':wf.sheetnames}
    for ws in wf:
        v=wv[ws.title]; cells={}; widths={k:d.width for k,d in ws.column_dimensions.items() if d.width}
        for row in ws.iter_rows():
            for c in row:
                if c.value is None: continue
                d={'nf':c.number_format}
                isf=isinstance(c.value,str) and c.value.startswith('=')
                if isf: d['f']=c.value; vv=v[c.coordinate].value; d['v']=vv if isinstance(vv,(int,float,str)) else None
                else:
                    d['v']=c.value if isinstance(c.value,(int,float,str)) else str(c.value)
                    col=c.font.color.rgb if c.font and c.font.color and isinstance(c.font.color.rgb,str) else ''
                    if isinstance(c.value,(int,float)) and col.endswith('0000FF'): d['in']=1
                if c.font and c.font.bold: d['b']=1
                if c.fill and c.fill.fill_type and isinstance(c.fill.fgColor.rgb,str) and c.fill.fgColor.rgb[-6:] not in('000000','FFFFFF'): d['fill']=c.fill.fgColor.rgb[-6:]
                cells[c.coordinate]=d
        M['sheets'][ws.title]={'cells':cells,'widths':widths,'maxr':ws.max_row,'maxc':ws.max_column}
    return M
if __name__=='__main__':
    json.dump(export(sys.argv[1]),open(sys.argv[2],'w'),ensure_ascii=False)
