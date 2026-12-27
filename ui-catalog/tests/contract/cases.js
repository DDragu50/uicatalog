// cases.js
//
// SHARED CONTRACT TEST — ONE SMALL VALID CONFIGURATION PER COMPONENT (decision 193, step 2).
// Each case: the render function's name, a function returning a fresh valid configuration (without id: the test adds
// it), optional extra arguments after the configuration, and the checks that do not apply. A new component adds one
// case here; the test reports a component without a case.
//   skip: 'ids'  the component has no id of its own (Chip collections: each chip has its own id, only when removable)

const items = () => [ { id:'one', label:'One', href:'#one', icon:'fa-solid fa-house' }, { id:'two', label:'Two', href:'#two', icon:'fa-solid fa-folder' } ];

export const CASES =
{
    barChart:{ render:'renderBarChart', config:() => ( { title:'Sales', categories:[ 'Jan', 'Feb', 'Mar' ], series:[ { name:'Online', values:[ 1, 2, 3 ] }, { name:'Stores', values:[ 3, 2, 1 ] } ] } ) },
    chartLegend:{ render:'renderChartLegend', config:() => ( { items:[ { name:'Online' }, { name:'Stores' } ] } ) },
    heatMap:{ render:'renderHeatMap', config:() => ( { title:'Journey', groups:[ { name:'Plan', cells:[ { name:'A', level:'BEST' }, { name:'B', level:null } ] } ] } ) },
    KPIcard:{ render:'renderKPIcard', config:() => ( { label:'Revenue', value:128400 } ) },
    accordion:{ render:'renderAccordion', config:() => ( { items:[ { id:'a1', title:'First', content:[ '<p>One</p>' ] }, { id:'a2', title:'Second', content:[ '<p>Two</p>' ] } ] } ) },
    actionMenu:{ render:'renderActionMenu', config:() => ( { label:'More actions', items:[ { key:'edit', label:'Edit' }, { key:'delete', label:'Delete' } ] } ) },
    appHeader:{ render:'renderAppHeader', config:() => ( { appName:'Orders', homeHref:'#home' } ) },
    axesFrame:{ render:'renderAxesFrame', config:() => ( { title:'Sales', categories:[ 'Jan', 'Feb', 'Mar' ] } ) },
    badge:{ render:'renderBadge', config:() => ( { name:'Ana Pop', notification:{ text:'AP' } } ) },
    breadcrumbs:{ render:'renderBreadcrumbs', config:() => ( { items:[ { label:'Home', href:'#home' }, { label:'Orders' } ] } ) },
    button:{ render:'renderButton', config:() => ( { label:'Save' } ) },
    calendar:{ render:'renderCalendar', config:() => ( { label:'Due date' } ) },
    checkboxRadio:{ render:'renderCheckboxRadio', config:() => ( { groupLabel:'Priority', options:[ { value:'a', label:'A' }, { value:'b', label:'B' } ] } ) },
    chip:{ render:'renderChips', config:() => ( { label:'Administrator' } ), collection:true, skip:[ 'ids' ] },
    collapsiblePanel:{ render:'renderCollapsiblePanel', config:() => ( { title:'Account details' } ) },
    contentGroup:{ render:'renderContentGroup', config:() => ( { label:'Personal data', semantic:'SECTION' } ) },
    copyArea:{ render:'renderCopyArea', config:() => ( { text:'npm install ui-catalog' } ) },
    form:{ render:'renderForm', config:() => ( {} ), args:() => [ [ '<p>Fields</p>' ] ] },
    lineChart:{ render:'renderLineChart', config:() => ( { title:'Visits', categories:[ 'Jan', 'Feb', 'Mar' ], series:[ { name:'A', values:[ 1, 2, 3 ] }, { name:'B', values:[ 3, 2, 1 ] } ] } ) },
    loader:{ render:'renderLoader', config:() => ( { label:'Loading', running:true, showDelayMs:0 } ) },
    message:{ render:'renderMessage', config:() => ( { title:'Saved', text:'Your order was updated.' } ) },
    meter:{ render:'renderMeter', config:() => ( { label:'Storage', value:72 } ) },
    notification:{ render:'renderNotification', config:() => ( { label:'Notifications', icon:'fa-solid fa-bell' } ) },
    notificationsPanel:{ render:'renderNotificationsPanel', config:() => ( { items:[ { id:'n1', text:'Order paid', time:'now' } ] } ) },
    pagination:{ render:'renderPagination', config:() => ( { totalItems:100, label:'Pages' } ) },
    paretoChart:{ render:'renderParetoChart', config:() => ( { title:'Returns', items:[ { name:'A', value:3 }, { name:'B', value:1 } ] } ) },
    percentBarChart:{ render:'renderPercentBarChart', config:() => ( { title:'Channels', categories:[ 'Jan', 'Feb', 'Mar' ], series:[ { name:'Online', values:[ 1, 2, 3 ] }, { name:'Stores', values:[ 3, 2, 1 ] } ] } ) },
    pieChart:{ render:'renderPieChart', config:() => ( { title:'Channels', items:[ { name:'A', value:3 }, { name:'B', value:1 } ] } ) },
    radarChart:{ render:'renderRadarChart', config:() => ( { title:'Skills', branches:[ 'A', 'B', 'C' ], series:[ { name:'X', values:[ 1, 2, 3 ] } ] } ) },
    searchBox:{ render:'renderSearchBox', config:() => ( { label:'Search orders' } ) },
    select:{ render:'renderSelect', config:() => ( { label:'Country', options:[ { value:'ro', label:'Romania' }, { value:'de', label:'Germany' } ] } ) },
    sideNavigation:{ render:'renderSideNavigation', config:() => ( { items:items() } ) },
    sparkline:{ render:'renderSparkline', config:() => ( { label:'Visits', data:[ 120, 95, 130, 150, 180 ] } ) },
    stepper:{ render:'renderStepper', config:() => ( { steps:[ { id:'s1', label:'Cart' }, { id:'s2', label:'Address' } ] } ) },
    table:{ render:'renderTable', config:() => ( { label:'Orders', columns:[ { field:'number', label:'Order', priority:'ALWAYS' } ], rows:[ { id:1, number:'ORD-1' } ] } ) },
    textArea:{ render:'renderTextArea', config:() => ( { label:'Comments' } ) },
    textInput:{ render:'renderTextInput', config:() => ( { label:'Customer name' } ) },
    toggle:{ render:'renderToggle', config:() => ( { label:'Email notifications' } ) },
    tooltip:{ render:'renderTooltip', config:( host ) => { const target = document.createElement('button'); target.textContent = 'Save'; host.before(target); return { text:'Save', target }; } },
    topNavigation:{ render:'renderTopNavigation', config:() => ( { items:items() } ) },
    treeView:{ render:'renderTreeView', config:() => ( { label:'Folder', items:[ { id:'docs', label:'Documents', children:[ { id:'cv', label:'CV.pdf' } ] } ] } ) },
    trendIndicator:{ render:'renderTrendIndicator', config:() => ( { label:'Revenue', value:0.042 } ) },
    uploadFiles:{ render:'renderUploadFiles', config:() => ( { label:'Attachments' } ) }
};
