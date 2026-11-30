import {normalizeRenderSettings} from './render-quality.js?v=0.5.0';

const choose=(value,choices,fallback)=>choices.includes(value)?value:fallback;
export function normalizePreviewPreferences(input={}){
  if(!input||typeof input!=='object')input={};
  const subject=input.subject||{};
  return {
    engine:choose(input.engine,['auto','software'],'auto'),
    render:normalizeRenderSettings(input.render),
    subject:{
      form:choose(subject.form,['feminine','masculine'],'feminine'),
      pose:'neutral',
      hair:choose(subject.hair,['sculpted','none'],'sculpted'),
      hairTone:choose(subject.hairTone,['dark','chestnut','light'],'chestnut')
    }
  };
}
