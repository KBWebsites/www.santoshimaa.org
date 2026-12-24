---
title: Events
layout: default
---
Photos and videos from the annual Santoshi Maa festival at the temple in Mariani, Jorhat, Assam.

<ul class="years">
{% for e in site.data.events %}<li><a href="#y{{ e.year }}">{{ e.year }}</a></li>
{% endfor %}</ul>

{% for e in site.data.events %}
<section class="event" id="y{{ e.year }}">
<h2><span class="event-year">{{ e.year }}</span> Friday, {{ e.date }}</h2>
{% if e.video %}<iframe src="https://www.youtube.com/embed/{{ e.video }}" title="Video of the {{ e.year }} festival" allowfullscreen loading="lazy"></iframe>{% endif %}
{% capture alt %}Santoshi Maa festival at Mariani, {{ e.date }} {{ e.year }}{% endcapture %}
{% include gallery.htm year=e.year images=e.photos alt=alt %}
</section>
{% endfor %}
