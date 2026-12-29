// Private analytics event structure. No provider connected yet; no IDs invented, nothing sent.
window.ATNAnalytics={track:function(name,data){if(window.console)console.debug('[atn-analytics:unconnected]',name,data||{});}};
