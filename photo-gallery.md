---
title: Photo Gallery
layout: default
---
<div class="gallery gallery-square">
<a href="/files/photo-gallery/(1).gif"><img src="/files/photo-gallery/(1).gif" alt="Santoshi Maa" loading="lazy" /></a>
{% for i in (2..57) %}<a href="/files/photo-gallery/({{i}}).jpg"><img src="/files/photo-gallery/({{i}}).jpg" alt="Santoshi Maa" loading="lazy" /></a>
{% endfor %}</div>
