---
title: Guest Book
layout: default
id: santoshimaa
---
{% comment %}
<h3 id="post-msg"></h3>
<form id="post-form" action="https://a.kishan.info/comments/?id={{ page.id }}" method="post">
<label for="name">Name</label><br>
<input type="text" id="name" name="name" style="width:50%" required><br>
<label for="msg">Comment (please do not post any personally identifiable information here)</label><br>
<textarea id="msg" name="msg" rows="8" style="width:50%" required></textarea><br>
<input type="text" name="foo" style="display:none">
<button type="submit">Post</button>
</form>
{% endcomment %}

<div id="comments">
{% include gb.htm %}
</div>
