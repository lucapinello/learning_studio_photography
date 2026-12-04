import {normalizeRenderSettings} from './render-quality.js?v=0.7.0';

const choose=(value,choices,fallback)=>choices.includes(value)?value:fallback;
export function normalizePreviewPreferences(input={}){
  if(!input||typeof input!=='object')input={};
  const subject=input.subject||{};
  const form=choose(subject.form,['feminine','masculine'],'feminine');
  const tones={feminine:'light',masculine:'chestnut'};
  for(const key of Object.keys(tones))tones[key]=choose(input.tones?.[key],['dark','chestnut','light'],tones[key]);
  tones[form]=choose(subject.hairTone,['dark','chestnut','light'],tones[form]);
  return {
    tones,
    engine:choose(input.engine,['auto','software'],'auto'),
    render:normalizeRenderSettings(input.render),
    subject:{
      form,
      pose:'neutral',
      hair:choose(subject.hair,['sculpted','none'],'sculpted'),
      hairTone:tones[form]
    }
  };
}
