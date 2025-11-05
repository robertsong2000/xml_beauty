# XML 美化工具

一个简单易用的XML美化工具，可以帮助您格式化和美化XML文件。

## 功能特点

- 📁 支持拖拽上传或点击选择XML文件
- 🎨 美观的现代化界面设计
- 🎯 可自定义缩进大小（2个空格、4个空格、8个空格或Tab）
- 🔄 可选择是否将属性换行显示
- 🌈 XML语法高亮显示
- 📋 一键复制格式化后的XML
- 💾 下载格式化后的XML文件
- 📱 响应式设计，支持移动设备

## 使用方法

1. 打开 `index.html` 文件在浏览器中
2. 点击上传区域或拖拽XML文件到上传区域
3. 选择格式化选项（缩进大小、属性换行）
4. 查看格式化后的XML结果
5. 可以复制或下载格式化后的XML文件

## 技术实现

- HTML5 文件API 处理文件上传
- DOMParser 解析XML
- Prism.js 实现XML语法高亮
- 响应式CSS设计

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 示例XML

您可以使用以下XML示例进行测试：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<catalog>
   <book id="bk101">
      <author>Gambardella, Matthew</author>
      <title>XML Developer's Guide</title>
      <genre>Computer</genre>
      <price>44.95</price>
      <publish_date>2000-10-01</publish_date>
      <description>An in-depth look at creating applications with XML.</description>
   </book>
   <book id="bk102">
      <author>Ralls, Kim</author>
      <title>Midnight Rain</title>
      <genre>Fantasy</genre>
      <price>5.95</price>
      <publish_date>2000-12-16</publish_date>
      <description>A former architect battles corporate zombies.</description>
   </book>
</catalog>
```