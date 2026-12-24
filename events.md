---
description: "Photos and videos from the annual Santoshi Maa festival at the temple in Mariani, Jorhat, Assam, from 2010 to today."
title: Events
layout: default
---
[मरियानी, जोरहाट, असम के मंदिर]({{ site.mariani_map }}){:target="_blank" rel="noopener"} में होने वाले संतोषी माता के वार्षिक उत्सव की तस्वीरें और वीडियो।
{: lang="hi"}

Photos and videos from the annual Santoshi Maa festival at the [temple in Mariani, Jorhat, Assam]({{ site.mariani_map }}){:target="_blank" rel="noopener"}.
{:.en}

<ul class="years years-stick no-print">
{% for e in site.data.events %}<li><a href="#y{{ e.year }}">{{ e.year }}</a></li>
{% endfor %}</ul>

<div class="photo-set">
{% for e in site.data.events %}
<section class="event" id="y{{ e.year }}">
<h2><span class="event-year">{{ e.year }}</span> <span lang="hi">शुक्रवार, {% include date_hi.htm date=e.date %}</span> <span class="en">Friday, {{ e.date }}</span></h2>
{% if e.video %}{% capture vtitle %}Video of the {{ e.year }} festival{% endcapture %}{% include video.htm id=e.video title=vtitle %}{% endif %}
{% capture alt %}Santoshi Maa festival at Mariani, {{ e.date }} {{ e.year }}{% endcapture %}
{% include gallery.htm year=e.year images=e.photos alt=alt label=e.year %}
</section>
{% endfor %}
</div>
