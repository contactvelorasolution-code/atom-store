-- ATOM Store: product colour (shown on products, used by the automatic photo search). Safe to run more than once.
alter table atom_private.products add column if not exists color text not null default '';

do $patch$
declare d text;
begin
 d:=pg_get_functiondef('atom_private.mutate(text,jsonb,uuid)'::regprocedure);
 if position('color=left(' in d)=0 then
  if position('insert into atom_private.products(name,sku,category,location,serial,photo,buy,sell,minimum)' in d)=0
     or position('trim(coalesce(p_payload->>''serial'','''')),coalesce(p_payload->>''photo'',''''),(p_payload->>''buy'')::numeric' in d)=0
     or position('serial=trim(coalesce(p_payload->>''serial'','''')),photo=' in d)=0 then
   raise exception 'mutate: product anchors not found';
  end if;
  d:=replace(d,'insert into atom_private.products(name,sku,category,location,serial,photo,buy,sell,minimum)',
               'insert into atom_private.products(name,sku,category,location,serial,color,photo,buy,sell,minimum)');
  d:=replace(d,'trim(coalesce(p_payload->>''serial'','''')),coalesce(p_payload->>''photo'',''''),(p_payload->>''buy'')::numeric',
               'trim(coalesce(p_payload->>''serial'','''')),left(trim(coalesce(p_payload->>''color'','''')),40),coalesce(p_payload->>''photo'',''''),(p_payload->>''buy'')::numeric');
  d:=replace(d,'serial=trim(coalesce(p_payload->>''serial'','''')),photo=',
               'serial=trim(coalesce(p_payload->>''serial'','''')),color=left(trim(coalesce(p_payload->>''color'','''')),40),photo=');
  execute d;
 end if;
end $patch$;

update atom_private.settings set revision=revision+1 where id=true;
