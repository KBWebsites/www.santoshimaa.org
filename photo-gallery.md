---
description: "Pictures of Santoshi Maa: murtis, paintings and posters."
title: Photo Gallery
layout: default
---
{% comment %}Larger pictures first in tall rows, then the small ones in shorter rows, so nothing is blown up.{% endcomment %}
<div class="photo-set">
{% for tier in (1..2) %}<div class="gallery photos{% if tier == 2 %} photos-small{% endif %}">
{% for p in site.data.photos %}{% assign area = p[3] | times: p[4] %}{% assign t = 1 %}{% if area < 120000 %}{% assign t = 2 %}{% endif %}{% if t != tier %}{% continue %}{% endif %}{% capture url %}https://i{% cycle '0', '1', '2' %}.wp.com/{{ site.domain }}/files/photo-gallery/({{ p[0] }}).{% if p[0] == 1 %}gif{% else %}jpg{% endif %}?crop={{ p[1] }}px,{{ p[2] }}px,{{ p[3] }}px,{{ p[4] }}px{% endcapture %}<a href="{{ url }}" data-w="{{ p[3] }}" data-h="{{ p[4] }}" style="--r:{{ p[3] | times: 1.0 | divided_by: p[4] | round: 3 }}"><img src="{{ url }}{% if p[4] > 560 %}&amp;h=560{% endif %}" alt="Santoshi Maa" width="{{ p[3] }}" height="{{ p[4] }}" loading="lazy" /></a>
{% endfor %}</div>
{% endfor %}</div>
