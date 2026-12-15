// 在研发管理模块目录运行 node scripts/check-project-permissions.cjs，使用真实模板和内存权限数据。
const assert = require('assert').strict;
const fs = require('fs');
const path = require('path');
const Vue = require('vue');
const sfc = require('vue/compiler-sfc');

// 仅渲染权限相关模板，不加载应用、请求接口或执行按钮操作。
function compile(page) {
  const filename = path.join(__dirname, '../pages', page + '.vue');
  const source = sfc.parse({ filename, source: fs.readFileSync(filename, 'utf8') }).template.content;
  const result = sfc.compileTemplate({ filename, source });
  assert.deepEqual(result.errors, [], filename);
  return new Function(result.code + '\nreturn {render, staticRenderFns};')();
}

const menu = compile('leftmenu/rdm-menu');
const more = compile('project/edittab/more-edit');

// 保留节点的文本和样式，以便检查设置入口与各操作按钮。
function render(component, project, permissions) {
  const vm = new Vue({
    ...component,
    data: () => ({
      projectData: project, projectList: [project], pageCount: 1,
      isProjectDialogShow: false, isTemplateShow: false
    }),
    methods: { addProject() {}, closeProject() {}, openProject() {}, deleteProject() {} }
  });
  vm.$AuthUtils = { hasRole: name => permissions.includes(name) };
  vm.$isMenuActive = () => false;
  vm.$t = key => key;
  const labels = [];
  function visit(node) {
    if (node.text) labels.push(node.text);
    if (node.data?.staticClass) labels.push(node.data.staticClass);
    (node.children || []).forEach(visit);
  }
  visit(vm._render());
  vm.$destroy();
  return labels.join(' ');
}

// 左侧菜单仅渲染已有的列表项，不改变“我的项目”的筛选范围。
for (const [role, permissions, canManage, canDelete] of [
  ['member', [], false, false],
  ['leader', [], true, false],
  ['owner', [], true, true],
  ['none', ['PROJECT_MANAGE'], true, true],
  ['member', ['PROJECT_MANAGE', 'PROJECT_TEMPLATE_MANAGE'], true, true]
]) {
  const project = { id: 1, isOwner: role === 'owner', isLeader: role === 'leader', isClose: 0 };
  assert.equal(render(menu, project, permissions).includes('tsfont-setting'), canManage);
  const open = render(more, project, permissions);
  assert.equal(open.includes('term.rdm.endproject'), canManage);
  assert.equal(open.includes('term.rdm.openproject'), false);
  assert.equal(open.includes('dialog.title.deletetarget'), canDelete);
  assert.equal(open.includes('term.rdm.saveastemplate'), permissions.includes('PROJECT_TEMPLATE_MANAGE'));
  const closed = render(more, { ...project, isClose: 1 }, permissions);
  assert.equal(closed.includes('term.rdm.endproject'), false);
  assert.equal(closed.includes('term.rdm.openproject'), permissions.includes('PROJECT_MANAGE'));
  assert.equal(closed.includes('dialog.title.deletetarget'), canDelete);
}
console.log('项目设置入口及操作按钮权限校验通过');
