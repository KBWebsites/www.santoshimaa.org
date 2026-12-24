---
title: Home
hero: true
layout: default
---
{% assign latest = site.data.events.first %}
## Festival at Mariani, Assam

The annual Santoshi Maa festival was last held at the temple in Mariani, Jorhat, Assam on Friday, {{ latest.date }} {{ latest.year }}.

{% include gallery.htm year=latest.year images=latest.photos limit=8 alt="Santoshi Maa festival at Mariani" %}

[See photos from all {{ site.data.events.size }} festivals](/events/)
{:.more}
