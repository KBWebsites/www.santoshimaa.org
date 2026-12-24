---
title: Photo Gallery
layout: default
---
<div class="gallery gallery-square">
{% for i in (1..57) %}{% capture file %}/files/photo-gallery/({{ i }}).{% if i == 1 %}gif{% else %}jpg{% endif %}{% endcapture %}<a href="{{ file }}"><img src="https://i{% cycle '0', '1', '2' %}.wp.com/{{ site.domain }}{{ file }}?resize=360,360" alt="Santoshi Maa" width="360" height="360" loading="lazy" /></a>
{% endfor %}</div>
